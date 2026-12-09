import type { NextFunction, Request, RequestHandler, Response } from "express";

import type {
  ArmazenamentoAvatar,
  RepositorioLogs,
  UnidadeTrabalho,
} from "../dominio/contratos.js";
import type { Usuario } from "../dominio/entidades.js";
import type { Configuracoes } from "../nucleo/configuracoes.js";
import { NaoAutorizadoErro } from "../nucleo/erros.js";
import { decodificarToken } from "../nucleo/seguranca.js";
import { ServicoAgenda } from "../servicos/servicoAgenda.js";
import { ServicoAutenticacao } from "../servicos/servicoAutenticacao.js";
import { ServicoConta } from "../servicos/servicoConta.js";
import { ServicoPerfil } from "../servicos/servicoPerfil.js";
import { ServicoTarefas } from "../servicos/servicoTarefas.js";

export interface ServicosAplicacao {
  configuracoes: Configuracoes;
  uow: UnidadeTrabalho;
  repoLogs: RepositorioLogs;
  armazenamentoAvatar: ArmazenamentoAvatar;
  servicoAutenticacao: ServicoAutenticacao;
  servicoAgenda: ServicoAgenda;
  servicoTarefas: ServicoTarefas;
  servicoPerfil: ServicoPerfil;
  servicoConta: ServicoConta;
  verificarSaudePostgres: () => Promise<boolean>;
  verificarSaudeMongo: () => Promise<boolean>;
}

export type ManipuladorAsync = (
  req: Request,
  res: Response,
  next: NextFunction,
) => Promise<void>;

export function envolverRota(fn: ManipuladorAsync): RequestHandler {
  return (req, res, next) => {
    void fn(req, res, next).catch(next);
  };
}

export function montarServicos(deps: {
  configuracoes: Configuracoes;
  uow: UnidadeTrabalho;
  repoLogs: RepositorioLogs;
  armazenamentoAvatar: ArmazenamentoAvatar;
  verificarSaudePostgres: () => Promise<boolean>;
  verificarSaudeMongo: () => Promise<boolean>;
}): ServicosAplicacao {
  const servicoAutenticacao = new ServicoAutenticacao(
    deps.uow,
    deps.repoLogs,
    deps.configuracoes,
  );
  const servicoAgenda = new ServicoAgenda(deps.uow);
  const servicoTarefas = new ServicoTarefas(deps.uow, deps.repoLogs);
  const servicoPerfil = new ServicoPerfil(
    deps.uow,
    deps.repoLogs,
    deps.armazenamentoAvatar,
  );
  const servicoConta = new ServicoConta(
    deps.uow,
    deps.repoLogs,
    deps.armazenamentoAvatar,
  );

  return {
    ...deps,
    servicoAutenticacao,
    servicoAgenda,
    servicoTarefas,
    servicoPerfil,
    servicoConta,
  };
}

export function criarMiddlewareAutenticacao(servicos: ServicosAplicacao): RequestHandler {
  return envolverRota(async (req, res, next) => {
    const cabecalhoAuth = req.headers.authorization || "";
    const prefixo = "Bearer ";
    if (!cabecalhoAuth.startsWith(prefixo)) {
      throw new NaoAutorizadoErro("Token de autenticação ausente");
    }

    const token = cabecalhoAuth.slice(prefixo.length).trim();
    if (!token) {
      throw new NaoAutorizadoErro("Token de autenticação ausente");
    }

    const dados = decodificarToken(token, servicos.configuracoes);
    if (dados.tipo !== "acesso") {
      throw new NaoAutorizadoErro("Tipo de token inválido");
    }

    const usuarioId = String(dados.sub || "");
    const usuario = await servicos.uow.perfil.buscarPorId(usuarioId);
    if (usuario === null) {
      throw new NaoAutorizadoErro("Usuário da sessão não existe mais");
    }

    res.locals.usuario = usuario;
    next();
  });
}

export function obterUsuarioAtual(res: Response): Usuario {
  const usuario = res.locals.usuario as Usuario | undefined;
  if (!usuario) {
    throw new NaoAutorizadoErro("Token de autenticação ausente");
  }
  return usuario;
}
