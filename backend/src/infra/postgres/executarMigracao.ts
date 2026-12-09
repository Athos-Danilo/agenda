import { criarPoolPostgres } from "../../nucleo/bancoPostgres.js";
import { criarConfiguracoes } from "../../nucleo/configuracoes.js";
import { garantirEstruturaPostgres } from "./migracoes.js";

async function rodar(): Promise<void> {
  const cfg = criarConfiguracoes();
  const pool = criarPoolPostgres(cfg.direct_database_url);
  try {
    await garantirEstruturaPostgres(pool);
    console.log("Tabelas e indices do PostgreSQL verificados com sucesso.");
  } finally {
    await pool.end();
  }
}

void rodar().catch((erro) => {
  console.error("Falha ao aplicar migracao no PostgreSQL:", erro);
  process.exit(1);
});
