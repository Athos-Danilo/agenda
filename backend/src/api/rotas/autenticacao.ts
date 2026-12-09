import { Router } from "express";

import {
  esquemaBuscarPergunta,
  esquemaCadastro,
  esquemaLogin,
  esquemaRedefinirSenha,
  esquemaRenovarToken,
  esquemaSair,
} from "../../esquemas/autenticacao.js";
import {
  type ServicosAplicacao,
  criarMiddlewareAutenticacao,
  envolverRota,
  obterUsuarioAtual,
} from "../dependencias.js";
import { montarPreferenciasSaida, montarUsuarioSaida } from "../serializadores.js";

export function criarRoteadorAutenticacao(servicos: ServicosAplicacao): Router {
  const roteador = Router();
  const autenticar = criarMiddlewareAutenticacao(servicos);

  roteador.post(
    "/register",
    envolverRota(async (req, res) => {
      const corpo = esquemaCadastro.parse(req.body ?? {});
      const resultado = await servicos.servicoAutenticacao.cadastrarUsuario(corpo);

      res.status(201).json({
        token_acesso: resultado.token_acesso,
        token_refresh: resultado.token_refresh,
        tipo_token: "bearer",
        usuario: montarUsuarioSaida(resultado.usuario),
        preferencias: montarPreferenciasSaida(resultado.preferencias),
      });
    }),
  );

  roteador.post(
    "/login",
    envolverRota(async (req, res) => {
      const corpo = esquemaLogin.parse(req.body ?? {});
      const resultado = await servicos.servicoAutenticacao.entrarComEmailESenha(
        corpo.email,
        corpo.senha,
        corpo.manter_conectado,
      );

      res.json({
        token_acesso: resultado.token_acesso,
        token_refresh: resultado.token_refresh,
        tipo_token: "bearer",
        usuario: montarUsuarioSaida(resultado.usuario),
        preferencias: montarPreferenciasSaida(resultado.preferencias),
      });
    }),
  );

  roteador.post(
    "/forgot-password/question",
    envolverRota(async (req, res) => {
      const corpo = esquemaBuscarPergunta.parse(req.body ?? {});
      const pergunta = await servicos.servicoAutenticacao.obterPerguntaSecreta(corpo.email);

      res.json({
        email: corpo.email.trim().toLowerCase(),
        pergunta_secreta: pergunta,
      });
    }),
  );

  roteador.post(
    "/forgot-password/reset",
    envolverRota(async (req, res) => {
      const corpo = esquemaRedefinirSenha.parse(req.body ?? {});
      await servicos.servicoAutenticacao.redefinirSenhaPorPergunta(
        corpo.email,
        corpo.resposta_secreta,
        corpo.nova_senha,
      );

      res.json({ mensagem: "Senha redefinida com sucesso" });
    }),
  );

  roteador.post(
    "/refresh",
    envolverRota(async (req, res) => {
      const corpo = esquemaRenovarToken.parse(req.body ?? {});
      const novoAcesso = await servicos.servicoAutenticacao.renovarTokenAcesso(corpo.token_refresh);

      res.json({
        token_acesso: novoAcesso,
        tipo_token: "bearer",
      });
    }),
  );

  roteador.post(
    "/logout",
    autenticar,
    envolverRota(async (req, res) => {
      const usuarioAtual = obterUsuarioAtual(res);
      const corpo = esquemaSair.parse(req.body ?? {});
      await servicos.servicoAutenticacao.sair(usuarioAtual.id, corpo.token_refresh);

      res.json({ mensagem: "Sessão encerrada com sucesso" });
    }),
  );

  return roteador;
}
