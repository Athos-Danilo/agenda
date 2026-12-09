import crypto from "node:crypto";

import type { RepositorioLogs, UnidadeTrabalho } from "../dominio/contratos.js";
import {
  type PreferenciasUsuario,
  type SessaoUsuario,
  type Usuario,
  criarPreferenciasPadrao,
  criarUsuarioPadrao,
} from "../dominio/entidades.js";
import type { Configuracoes } from "../nucleo/configuracoes.js";
import {
  ConflitoErro,
  ErroValidacao,
  NaoAutorizadoErro,
  NaoEncontradoErro,
} from "../nucleo/erros.js";
import {
  calcularIniciais,
  criarTokenAcesso,
  criarTokenRefresh,
  decodificarToken,
  gerarHashSegredo,
  gerarHashTexto,
  normalizarRespostaSecreta,
  verificarHashSegredo,
} from "../nucleo/seguranca.js";
import { validarENormalizarEmail, validarSenhaForte } from "./validacoesComuns.js";

export const VERSAO_ATUAL_TERMOS = "2026.1";

export interface DadosCadastro {
  nome: string;
  email: string;
  senha: string;
  pergunta_secreta: string;
  resposta_secreta: string;
  foco?: string;
  tela_inicial?: string;
  aceitou_termos: boolean;
  manter_conectado?: boolean;
}

export interface ResultadoAutenticacao {
  token_acesso: string;
  token_refresh: string;
  usuario: Usuario;
  preferencias: PreferenciasUsuario;
}

export class ServicoAutenticacao {
  constructor(
    private readonly uow: UnidadeTrabalho,
    private readonly repoLogs: RepositorioLogs,
    private readonly configuracoes: Configuracoes,
  ) {}

  async cadastrarUsuario(dados: DadosCadastro): Promise<ResultadoAutenticacao> {
    if (!dados.aceitou_termos) {
      throw new ErroValidacao("Você precisa aceitar os termos de uso para continuar");
    }

    const nomeLimpo = dados.nome.trim();
    if (!nomeLimpo) {
      throw new ErroValidacao("Informe o nome da conta");
    }

    const emailLimpo = validarENormalizarEmail(dados.email);
    validarSenhaForte(dados.senha);

    const perguntaLimpa = dados.pergunta_secreta.trim();
    if (perguntaLimpa.length < 3) {
      throw new ErroValidacao("Informe uma pergunta secreta com pelo menos 3 caracteres");
    }

    const respostaLimpa = normalizarRespostaSecreta(dados.resposta_secreta);
    if (!respostaLimpa) {
      throw new ErroValidacao("Informe a resposta da sua pergunta secreta");
    }

    const usuario = criarUsuarioPadrao({
      id: crypto.randomUUID(),
      email: emailLimpo,
      nome: nomeLimpo,
      iniciais: calcularIniciais(nomeLimpo),
      foco: (dados.foco || "").trim() || "Trabalho e Projetos",
      tema_avatar: "sapphire",
      senha_hash: gerarHashSegredo(dados.senha),
      pergunta_secreta: perguntaLimpa,
      resposta_secreta_hash: gerarHashSegredo(respostaLimpa),
      aceitou_termos_em: new Date(),
      versao_termos: VERSAO_ATUAL_TERMOS,
    });

    const preferencias = criarPreferenciasPadrao(usuario.id, {
      tela_inicial: (dados.tela_inicial || "").trim() || "Agenda por Horários",
    });

    const manterConectado = dados.manter_conectado ?? true;

    const resultado = await this.uow.executarTransacao(async (repos) => {
      const existente = await repos.perfil.buscarPorEmail(emailLimpo);
      if (existente !== null) {
        throw new ConflitoErro("Já existe uma conta cadastrada com esse e-mail");
      }

      await repos.perfil.criarUsuario(usuario, preferencias);
      const tokenAcesso = criarTokenAcesso(usuario.id, this.configuracoes);
      const { token: tokenRefresh, expiraEm } = criarTokenRefresh(
        usuario.id,
        manterConectado,
        this.configuracoes,
      );

      const sessao: SessaoUsuario = {
        id: crypto.randomUUID(),
        usuario_id: usuario.id,
        hash_refresh_token: gerarHashTexto(tokenRefresh),
        manter_conectado: manterConectado,
        expira_em: expiraEm,
        revogada_em: null,
        criado_em: new Date(),
      };
      await repos.sessoes.salvarSessao(sessao);

      return {
        token_acesso: tokenAcesso,
        token_refresh: tokenRefresh,
        usuario,
        preferencias,
      };
    });

    await this.repoLogs.registrar({
      id: crypto.randomUUID(),
      usuario_id: usuario.id,
      acao: "cadastro_local",
      detalhes: { email: usuario.email },
      criado_em: new Date(),
    });

    return resultado;
  }

  async entrarComEmailESenha(
    email: string,
    senha: string,
    manterConectado: boolean = true,
  ): Promise<ResultadoAutenticacao> {
    const emailLimpo = email.trim().toLowerCase();
    if (!emailLimpo || !senha) {
      throw new NaoAutorizadoErro("E-mail ou senha inválidos");
    }

    const resultado = await this.uow.executarTransacao(async (repos) => {
      const usuario = await repos.perfil.buscarPorEmail(emailLimpo);
      if (usuario === null || !verificarHashSegredo(senha, usuario.senha_hash)) {
        throw new NaoAutorizadoErro("E-mail ou senha inválidos");
      }

      let preferencias = await repos.perfil.buscarPreferencias(usuario.id);
      if (preferencias === null) {
        preferencias = await repos.perfil.salvarPreferencias(criarPreferenciasPadrao(usuario.id));
      }

      const tokenAcesso = criarTokenAcesso(usuario.id, this.configuracoes);
      const { token: tokenRefresh, expiraEm } = criarTokenRefresh(
        usuario.id,
        manterConectado,
        this.configuracoes,
      );

      await repos.sessoes.salvarSessao({
        id: crypto.randomUUID(),
        usuario_id: usuario.id,
        hash_refresh_token: gerarHashTexto(tokenRefresh),
        manter_conectado: manterConectado,
        expira_em: expiraEm,
        revogada_em: null,
        criado_em: new Date(),
      });

      return {
        token_acesso: tokenAcesso,
        token_refresh: tokenRefresh,
        usuario,
        preferencias,
      };
    });

    await this.repoLogs.registrar({
      id: crypto.randomUUID(),
      usuario_id: resultado.usuario.id,
      acao: "login_local",
      detalhes: { email: resultado.usuario.email },
      criado_em: new Date(),
    });

    return resultado;
  }

  async obterPerguntaSecreta(email: string): Promise<string> {
    const emailLimpo = validarENormalizarEmail(email);
    const usuario = await this.uow.perfil.buscarPorEmail(emailLimpo);
    if (usuario === null) {
      throw new NaoEncontradoErro("Nenhuma conta encontrada com esse e-mail");
    }
    if (!usuario.pergunta_secreta.trim()) {
      throw new ErroValidacao("Esta conta ainda não possui pergunta secreta cadastrada");
    }
    return usuario.pergunta_secreta;
  }

  async redefinirSenhaPorPergunta(
    email: string,
    respostaSecreta: string,
    novaSenha: string,
  ): Promise<void> {
    const emailLimpo = validarENormalizarEmail(email);
    validarSenhaForte(novaSenha);
    const respostaLimpa = normalizarRespostaSecreta(respostaSecreta);
    if (!respostaLimpa) {
      throw new ErroValidacao("Informe a resposta da pergunta secreta");
    }

    const usuarioId = await this.uow.executarTransacao(async (repos) => {
      const usuario = await repos.perfil.buscarPorEmail(emailLimpo);
      if (usuario === null) {
        throw new NaoEncontradoErro("Nenhuma conta encontrada com esse e-mail");
      }
      if (!usuario.resposta_secreta_hash) {
        throw new ErroValidacao("Esta conta ainda não possui pergunta secreta cadastrada");
      }
      if (!verificarHashSegredo(respostaLimpa, usuario.resposta_secreta_hash)) {
        throw new NaoAutorizadoErro("Resposta secreta incorreta");
      }

      usuario.senha_hash = gerarHashSegredo(novaSenha);
      await repos.perfil.atualizarUsuario(usuario);
      await repos.sessoes.revogarTodasDoUsuario(usuario.id);
      return usuario.id;
    });

    await this.repoLogs.registrar({
      id: crypto.randomUUID(),
      usuario_id: usuarioId,
      acao: "senha_redefinida",
      detalhes: {},
      criado_em: new Date(),
    });
  }

  async renovarTokenAcesso(tokenRefresh: string): Promise<string> {
    const dados = decodificarToken(tokenRefresh, this.configuracoes);
    if (dados.tipo !== "refresh") {
      throw new NaoAutorizadoErro("Token de renovação inválido");
    }

    const hashToken = gerarHashTexto(tokenRefresh);
    const sessao = await this.uow.sessoes.buscarAtivaPorHash(hashToken);
    if (sessao === null) {
      throw new NaoAutorizadoErro("Sessão expirada ou encerrada");
    }

    const usuario = await this.uow.perfil.buscarPorId(sessao.usuario_id);
    if (usuario === null) {
      throw new NaoAutorizadoErro("Conta não encontrada");
    }

    return criarTokenAcesso(usuario.id, this.configuracoes);
  }

  async sair(usuarioId: string, tokenRefresh: string | null = null): Promise<void> {
    await this.uow.executarTransacao(async (repos) => {
      if (tokenRefresh) {
        const hashToken = gerarHashTexto(tokenRefresh);
        const sessao = await repos.sessoes.buscarAtivaPorHash(hashToken);
        if (sessao && sessao.usuario_id === usuarioId) {
          await repos.sessoes.revogarSessao(sessao.id);
        }
      } else {
        await repos.sessoes.revogarTodasDoUsuario(usuarioId);
      }
    });

    await this.repoLogs.registrar({
      id: crypto.randomUUID(),
      usuario_id: usuarioId,
      acao: "logout",
      detalhes: {},
      criado_em: new Date(),
    });
  }
}
