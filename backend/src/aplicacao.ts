import fs from "node:fs";
import path from "node:path";

import cors from "cors";
import express, { type Express } from "express";
import type { Db, MongoClient } from "mongodb";
import type { Pool } from "pg";

import { montarServicos } from "./api/dependencias.js";
import { criarRoteadorAgenda } from "./api/rotas/agenda.js";
import { criarRoteadorAutenticacao } from "./api/rotas/autenticacao.js";
import { criarRoteadorPerfil } from "./api/rotas/perfil.js";
import { criarRoteadorSaude } from "./api/rotas/saude.js";
import { criarRoteadorTarefas } from "./api/rotas/tarefas.js";
import type {
  ArmazenamentoAvatar,
  RepositorioLogs,
  UnidadeTrabalho,
} from "./dominio/contratos.js";
import { ArmazenamentoLocal } from "./infra/armazenamento/armazenamentoLocal.js";
import { RepositorioLogsMongo } from "./infra/mongo/repositorios.js";
import { UnidadeTrabalhoPostgres } from "./infra/postgres/unidadeTrabalho.js";
import {
  type Configuracoes,
  criarConfiguracoes,
  obterListaOrigensCors,
} from "./nucleo/configuracoes.js";
import { NaoEncontradoErro, tratadorDeErrosHttp } from "./nucleo/erros.js";

export interface OpcoesAplicacao {
  configuracoes?: Configuracoes;
  poolPostgres?: Pool;
  clienteMongo?: MongoClient;
  bancoMongo?: Db;
  uow?: UnidadeTrabalho;
  repoLogs?: RepositorioLogs;
  armazenamentoAvatar?: ArmazenamentoAvatar;
}

export function criarAplicacao(opcoes: OpcoesAplicacao = {}): Express {
  const cfg = opcoes.configuracoes ?? criarConfiguracoes();

  const uow =
    opcoes.uow ??
    (opcoes.poolPostgres ? new UnidadeTrabalhoPostgres(opcoes.poolPostgres) : undefined);

  const repoLogs =
    opcoes.repoLogs ??
    (opcoes.bancoMongo ? new RepositorioLogsMongo(opcoes.bancoMongo) : undefined);

  if (!uow || !repoLogs) {
    throw new Error(
      "Dependencias de banco ausentes ao criar aplicacao (forneca poolPostgres/bancoMongo ou fakes).",
    );
  }

  const armazenamentoAvatar =
    opcoes.armazenamentoAvatar ?? new ArmazenamentoLocal(cfg.pasta_uploads);

  const servicos = montarServicos({
    configuracoes: cfg,
    uow,
    repoLogs,
    armazenamentoAvatar,
    verificarSaudePostgres: async () => {
      if (!opcoes.poolPostgres) {
        return true;
      }
      try {
        await opcoes.poolPostgres.query("SELECT 1");
        return true;
      } catch {
        return false;
      }
    },
    verificarSaudeMongo: async () => {
      if (!opcoes.clienteMongo && !opcoes.bancoMongo) {
        return true;
      }
      try {
        if (opcoes.bancoMongo) {
          await opcoes.bancoMongo.command({ ping: 1 });
        } else if (opcoes.clienteMongo) {
          await opcoes.clienteMongo.db("admin").command({ ping: 1 });
        }
        return true;
      } catch {
        return false;
      }
    },
  });

  const app = express();
  app.use(
    cors({
      origin: obterListaOrigensCors(cfg.origens_cors),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "2mb" }));

  if (cfg.storage_mode === "local") {
    const pastaUploads = path.resolve(cfg.pasta_uploads);
    fs.mkdirSync(pastaUploads, { recursive: true });
    app.use("/uploads", express.static(pastaUploads));
  }

  app.use("/", criarRoteadorSaude(servicos));
  app.use("/api/auth", criarRoteadorAutenticacao(servicos));
  app.use("/api/agenda", criarRoteadorAgenda(servicos));
  app.use("/api/tasks", criarRoteadorTarefas(servicos));
  app.use("/api", criarRoteadorPerfil(servicos));

  app.use((_req, _res, next) => {
    next(new NaoEncontradoErro("Rota não encontrada"));
  });

  app.use(tratadorDeErrosHttp);

  return app;
}
