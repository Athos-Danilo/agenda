import { Router } from "express";

import { type ServicosAplicacao, envolverRota } from "../dependencias.js";

export function criarRoteadorSaude(servicos: ServicosAplicacao): Router {
  const roteador = Router();

  roteador.get("/healthz", (_req, res) => {
    res.json({ status: "ok" });
  });

  roteador.get(
    "/readyz",
    envolverRota(async (_req, res) => {
      const pgOk = await servicos.verificarSaudePostgres();
      const mongoOk = await servicos.verificarSaudeMongo();

      const statusPg = pgOk ? "ok" : "erro";
      const statusMongo = mongoOk ? "ok" : "erro";
      const codigoHttp = pgOk && mongoOk ? 200 : 503;

      res.status(codigoHttp).json({
        postgres: statusPg,
        mongodb: statusMongo,
      });
    }),
  );

  return roteador;
}
