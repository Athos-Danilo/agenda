import { Router } from "express";
import multer from "multer";

import {
  esquemaAlterarPerguntaSecreta,
  esquemaAlterarSenha,
  esquemaApagarConta,
  esquemaAtualizarPerfil,
  esquemaAtualizarPreferencias,
} from "../../esquemas/perfil.js";
import { ErroValidacao } from "../../nucleo/erros.js";
import { TAMANHO_MAXIMO_AVATAR_BYTES } from "../../servicos/servicoPerfil.js";
import {
  type ServicosAplicacao,
  criarMiddlewareAutenticacao,
  envolverRota,
  obterUsuarioAtual,
} from "../dependencias.js";
import { montarPreferenciasSaida, montarUsuarioSaida } from "../serializadores.js";

const uploadAvatar = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: TAMANHO_MAXIMO_AVATAR_BYTES,
  },
});

export function criarRoteadorPerfil(servicos: ServicosAplicacao): Router {
  const roteador = Router();
  const autenticar = criarMiddlewareAutenticacao(servicos);

  roteador.use(autenticar);

  roteador.get(
    "/profile",
    envolverRota(async (_req, res) => {
      const usuarioAtual = obterUsuarioAtual(res);
      const dados = await servicos.servicoPerfil.obterPerfilCompleto(usuarioAtual.id);

      res.json({
        usuario: montarUsuarioSaida(dados.usuario),
        preferencias: montarPreferenciasSaida(dados.preferencias),
        estatisticas: dados.estatisticas,
      });
    }),
  );

  roteador.patch(
    "/profile",
    envolverRota(async (req, res) => {
      const usuarioAtual = obterUsuarioAtual(res);
      const corpo = esquemaAtualizarPerfil.parse(req.body ?? {});
      const atualizado = await servicos.servicoPerfil.atualizarPerfil(usuarioAtual.id, corpo);

      res.json(montarUsuarioSaida(atualizado));
    }),
  );

  roteador.patch(
    "/profile/password",
    envolverRota(async (req, res) => {
      const usuarioAtual = obterUsuarioAtual(res);
      const corpo = esquemaAlterarSenha.parse(req.body ?? {});
      await servicos.servicoPerfil.alterarSenha(
        usuarioAtual.id,
        corpo.senha_atual,
        corpo.nova_senha,
      );

      res.json({ mensagem: "Senha atualizada com sucesso" });
    }),
  );

  roteador.patch(
    "/profile/security-question",
    envolverRota(async (req, res) => {
      const usuarioAtual = obterUsuarioAtual(res);
      const corpo = esquemaAlterarPerguntaSecreta.parse(req.body ?? {});
      const atualizado = await servicos.servicoPerfil.alterarPerguntaSecreta(
        usuarioAtual.id,
        corpo.senha_atual,
        corpo.pergunta_secreta,
        corpo.resposta_secreta,
      );

      res.json(montarUsuarioSaida(atualizado));
    }),
  );

  roteador.post(
    "/profile/avatar",
    uploadAvatar.single("arquivo"),
    envolverRota(async (req, res) => {
      const usuarioAtual = obterUsuarioAtual(res);
      if (!req.file) {
        throw new ErroValidacao("Envie uma imagem para atualizar o avatar");
      }

      const url = await servicos.servicoPerfil.enviarAvatar(
        usuarioAtual.id,
        req.file.buffer,
        req.file.mimetype || "",
      );

      res.json({ url_avatar: url });
    }),
  );

  roteador.delete(
    "/profile/avatar",
    envolverRota(async (_req, res) => {
      const usuarioAtual = obterUsuarioAtual(res);
      await servicos.servicoPerfil.removerAvatar(usuarioAtual.id);

      res.json({ mensagem: "Foto removida com sucesso" });
    }),
  );

  roteador.patch(
    "/preferences",
    envolverRota(async (req, res) => {
      const usuarioAtual = obterUsuarioAtual(res);
      const corpo = esquemaAtualizarPreferencias.parse(req.body ?? {});

      const salvas = await servicos.servicoPerfil.atualizarPreferencias(usuarioAtual.id, {
        usuario_id: usuarioAtual.id,
        notificar_lembretes: corpo.notificar_lembretes,
        modo_nao_perturbe: corpo.modo_nao_perturbe,
        antecedencia_minutos: corpo.antecedencia_minutos,
        som_notificacao: corpo.som_notificacao,
        tela_inicial: corpo.tela_inicial,
        inicio_semana: corpo.inicio_semana,
        duracao_padrao: corpo.duracao_padrao,
        ocultar_calendario: corpo.ocultar_calendario,
        expandir_subtarefas: corpo.expandir_subtarefas,
      });

      res.json(montarPreferenciasSaida(salvas));
    }),
  );

  roteador.get(
    "/account/export",
    envolverRota(async (_req, res) => {
      const usuarioAtual = obterUsuarioAtual(res);
      const dados = await servicos.servicoConta.exportarDados(usuarioAtual.id);
      const conteudo = JSON.stringify(dados, null, 2);

      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Content-Disposition", 'attachment; filename="tarefas-backup.json"');
      res.status(200).send(conteudo);
    }),
  );

  roteador.delete(
    "/account",
    envolverRota(async (req, res) => {
      const usuarioAtual = obterUsuarioAtual(res);
      const corpo = esquemaApagarConta.parse(req.body ?? {});
      await servicos.servicoConta.apagarContaPermanentemente(usuarioAtual.id, corpo.confirmacao);

      res.json({ mensagem: "Conta apagada permanentemente" });
    }),
  );

  return roteador;
}
