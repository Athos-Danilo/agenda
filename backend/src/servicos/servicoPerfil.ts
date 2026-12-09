import crypto from "node:crypto";

import sharp from "sharp";

import type { ArmazenamentoAvatar, RepositorioLogs, UnidadeTrabalho } from "../dominio/contratos.js";
import {
  type PreferenciasUsuario,
  type Usuario,
  criarPreferenciasPadrao,
} from "../dominio/entidades.js";
import type { TemaAvatar } from "../dominio/enumeracoes.js";
import {
  ConflitoErro,
  ErroValidacao,
  NaoAutorizadoErro,
  NaoEncontradoErro,
} from "../nucleo/erros.js";
import {
  calcularIniciais,
  gerarHashSegredo,
  normalizarRespostaSecreta,
  verificarHashSegredo,
} from "../nucleo/seguranca.js";
import { validarENormalizarEmail, validarSenhaForte } from "./validacoesComuns.js";

export const TAMANHO_MAXIMO_AVATAR_BYTES = 5 * 1024 * 1024;
export const TIPOS_IMAGEM_PERMITIDOS = new Set(["image/jpeg", "image/png", "image/webp"]);

export interface EstatisticasPerfil {
  total_tarefas: number;
  compostas: number;
  concluidas: number;
}

export interface PerfilCompleto {
  usuario: Usuario;
  preferencias: PreferenciasUsuario;
  estatisticas: EstatisticasPerfil;
}

export interface DadosAtualizarPerfil {
  nome: string;
  email?: string | null;
  foco: string;
  bio: string;
  tema_avatar: TemaAvatar;
  fuso_horario?: string | null;
}

export class ServicoPerfil {
  constructor(
    private readonly uow: UnidadeTrabalho,
    private readonly repoLogs: RepositorioLogs,
    private readonly armazenamento: ArmazenamentoAvatar,
  ) {}

  async obterPerfilCompleto(usuarioId: string): Promise<PerfilCompleto> {
    const usuario = await this.uow.perfil.buscarPorId(usuarioId);
    if (usuario === null) {
      throw new NaoEncontradoErro("Usuário não encontrado");
    }

    let preferencias = await this.uow.perfil.buscarPreferencias(usuarioId);
    if (preferencias === null) {
      preferencias = await this.uow.executarTransacao((repos) =>
        repos.perfil.salvarPreferencias(criarPreferenciasPadrao(usuarioId)),
      );
    }

    const todasTarefas = await this.uow.tarefas.listarTodasDoUsuario(usuarioId);
    const compostas = todasTarefas.filter((t) => t.subtarefas.length > 0).length;
    const concluidas = todasTarefas.filter((t) => t.concluida).length;

    return {
      usuario,
      preferencias,
      estatisticas: {
        total_tarefas: todasTarefas.length,
        compostas,
        concluidas,
      },
    };
  }

  async atualizarPerfil(usuarioId: string, dados: DadosAtualizarPerfil): Promise<Usuario> {
    const nomeLimpo = dados.nome.trim();
    if (!nomeLimpo) {
      throw new ErroValidacao("O nome da conta não pode ficar vazio");
    }

    const emailLimpo =
      dados.email !== undefined && dados.email !== null
        ? validarENormalizarEmail(dados.email)
        : null;

    const atualizado = await this.uow.executarTransacao(async (repos) => {
      const usuario = await repos.perfil.buscarPorId(usuarioId);
      if (usuario === null) {
        throw new NaoEncontradoErro("Usuário não encontrado");
      }

      if (emailLimpo !== null && emailLimpo !== usuario.email.toLowerCase()) {
        const existente = await repos.perfil.buscarPorEmail(emailLimpo);
        if (existente !== null && existente.id !== usuarioId) {
          throw new ConflitoErro("Este e-mail já está em uso por outra conta");
        }
        usuario.email = emailLimpo;
      }

      usuario.nome = nomeLimpo;
      usuario.iniciais = calcularIniciais(nomeLimpo);
      usuario.foco = dados.foco.trim() || usuario.foco;
      usuario.bio = dados.bio.trim().slice(0, 140);
      usuario.tema_avatar = dados.tema_avatar;
      if (dados.fuso_horario) {
        usuario.fuso_horario = dados.fuso_horario.trim();
      }

      return repos.perfil.atualizarUsuario(usuario);
    });

    await this.repoLogs.registrar({
      id: crypto.randomUUID(),
      usuario_id: usuarioId,
      acao: "perfil_atualizado",
      detalhes: {},
      criado_em: new Date(),
    });

    return atualizado;
  }

  async alterarSenha(usuarioId: string, senhaAtual: string, novaSenha: string): Promise<void> {
    validarSenhaForte(novaSenha);

    await this.uow.executarTransacao(async (repos) => {
      const usuario = await repos.perfil.buscarPorId(usuarioId);
      if (usuario === null) {
        throw new NaoEncontradoErro("Usuário não encontrado");
      }
      if (!verificarHashSegredo(senhaAtual, usuario.senha_hash)) {
        throw new NaoAutorizadoErro("Senha atual incorreta");
      }

      usuario.senha_hash = gerarHashSegredo(novaSenha);
      await repos.perfil.atualizarUsuario(usuario);
    });

    await this.repoLogs.registrar({
      id: crypto.randomUUID(),
      usuario_id: usuarioId,
      acao: "senha_alterada",
      detalhes: {},
      criado_em: new Date(),
    });
  }

  async alterarPerguntaSecreta(
    usuarioId: string,
    senhaAtual: string,
    perguntaSecreta: string,
    respostaSecreta: string,
  ): Promise<Usuario> {
    const perguntaLimpa = perguntaSecreta.trim();
    if (perguntaLimpa.length < 3) {
      throw new ErroValidacao("Informe uma pergunta secreta com pelo menos 3 caracteres");
    }

    const respostaLimpa = normalizarRespostaSecreta(respostaSecreta);
    if (!respostaLimpa) {
      throw new ErroValidacao("Informe a nova resposta da pergunta secreta");
    }

    const atualizado = await this.uow.executarTransacao(async (repos) => {
      const usuario = await repos.perfil.buscarPorId(usuarioId);
      if (usuario === null) {
        throw new NaoEncontradoErro("Usuário não encontrado");
      }
      if (!verificarHashSegredo(senhaAtual, usuario.senha_hash)) {
        throw new NaoAutorizadoErro("Senha atual incorreta");
      }

      usuario.pergunta_secreta = perguntaLimpa;
      usuario.resposta_secreta_hash = gerarHashSegredo(respostaLimpa);
      return repos.perfil.atualizarUsuario(usuario);
    });

    await this.repoLogs.registrar({
      id: crypto.randomUUID(),
      usuario_id: usuarioId,
      acao: "pergunta_secreta_alterada",
      detalhes: {},
      criado_em: new Date(),
    });

    return atualizado;
  }

  async atualizarPreferencias(
    usuarioId: string,
    novas: PreferenciasUsuario,
  ): Promise<PreferenciasUsuario> {
    return this.uow.executarTransacao(async (repos) => {
      const usuario = await repos.perfil.buscarPorId(usuarioId);
      if (usuario === null) {
        throw new NaoEncontradoErro("Usuário não encontrado");
      }

      return repos.perfil.salvarPreferencias({
        ...novas,
        usuario_id: usuarioId,
      });
    });
  }

  async enviarAvatar(
    usuarioId: string,
    conteudoBytes: Buffer,
    tipoConteudo: string,
  ): Promise<string> {
    if (!TIPOS_IMAGEM_PERMITIDOS.has(tipoConteudo)) {
      throw new ErroValidacao("Formato não suportado. Envie JPG, PNG ou WEBP");
    }
    if (conteudoBytes.length === 0 || conteudoBytes.length > TAMANHO_MAXIMO_AVATAR_BYTES) {
      throw new ErroValidacao("A imagem precisa ter até 5 MB");
    }

    const bytesLimpos = await this.limparERedimensionarImagem(conteudoBytes);

    let urlAntiga = "";
    const novaUrl = await this.uow.executarTransacao(async (repos) => {
      const usuario = await repos.perfil.buscarPorId(usuarioId);
      if (usuario === null) {
        throw new NaoEncontradoErro("Usuário não encontrado");
      }

      urlAntiga = usuario.url_avatar;
      const urlSalva = await this.armazenamento.salvarAvatar(
        usuarioId,
        bytesLimpos,
        "image/png",
      );
      usuario.url_avatar = urlSalva;
      await repos.perfil.atualizarUsuario(usuario);
      return urlSalva;
    });

    if (urlAntiga) {
      await this.armazenamento.removerAvatar(urlAntiga);
    }

    return novaUrl;
  }

  async removerAvatar(usuarioId: string): Promise<void> {
    let urlAntiga = "";
    await this.uow.executarTransacao(async (repos) => {
      const usuario = await repos.perfil.buscarPorId(usuarioId);
      if (usuario === null) {
        throw new NaoEncontradoErro("Usuário não encontrado");
      }

      urlAntiga = usuario.url_avatar;
      usuario.url_avatar = "";
      await repos.perfil.atualizarUsuario(usuario);
    });

    if (urlAntiga) {
      await this.armazenamento.removerAvatar(urlAntiga);
    }
  }

  private async limparERedimensionarImagem(conteudoBytes: Buffer): Promise<Buffer> {
    try {
      // A orientacao EXIF eh aplicada na rotacao antes de gerar o PNG limpo sem metadados
      return await sharp(conteudoBytes)
        .rotate()
        .resize(256, 256, { fit: "inside", withoutEnlargement: true })
        .png({ compressionLevel: 9 })
        .toBuffer();
    } catch {
      throw new ErroValidacao("Arquivo enviado não é uma imagem válida");
    }
  }
}
