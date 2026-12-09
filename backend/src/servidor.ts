import { criarAplicacao } from "./aplicacao.js";
import { garantirEstruturaPostgres } from "./infra/postgres/migracoes.js";
import { criarClienteMongo, garantirIndicesMongo } from "./nucleo/bancoMongo.js";
import { criarPoolPostgres } from "./nucleo/bancoPostgres.js";
import { criarConfiguracoes } from "./nucleo/configuracoes.js";

async function iniciarServidor(): Promise<void> {
  const cfg = criarConfiguracoes();

  const poolPostgres = criarPoolPostgres(cfg.database_url);
  await garantirEstruturaPostgres(poolPostgres);

  const clienteMongo = criarClienteMongo(cfg.mongodb_uri);
  await clienteMongo.connect();
  const bancoMongo = clienteMongo.db(cfg.mongodb_db);
  await garantirIndicesMongo(bancoMongo);

  const app = criarAplicacao({
    configuracoes: cfg,
    poolPostgres,
    clienteMongo,
    bancoMongo,
  });

  const host = process.env.HOST || "0.0.0.0";
  const servidorHttp = app.listen(cfg.porta, host, () => {
    console.log(`Tarefas API (Node.js + Express) rodando em http://${host}:${cfg.porta}`);
  });

  const encerrar = async () => {
    servidorHttp.close();
    await Promise.allSettled([poolPostgres.end(), clienteMongo.close()]);
    process.exit(0);
  };

  process.on("SIGINT", () => {
    void encerrar();
  });
  process.on("SIGTERM", () => {
    void encerrar();
  });
}

void iniciarServidor().catch((erro) => {
  console.error("Falha ao inicializar servidor:", erro);
  process.exit(1);
});
