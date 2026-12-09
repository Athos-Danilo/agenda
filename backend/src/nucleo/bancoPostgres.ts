import { URL } from "node:url";

import { Pool, type PoolConfig } from "pg";

export interface ArgumentosConexaoPostgres {
  ssl?: { rejectUnauthorized: boolean };
}

export interface ResultadoUrlPostgres {
  urlLimpa: string;
  argumentos: ArgumentosConexaoPostgres;
}

export function prepararUrlEArgumentosPostgres(urlBanco: string): ResultadoUrlPostgres {
  const urlNormalizada = urlBanco.replace(/^postgresql\+asyncpg:\/\//, "postgresql://");

  if (urlNormalizada.startsWith("sqlite")) {
    return { urlLimpa: urlNormalizada, argumentos: {} };
  }

  const parsed = new URL(urlNormalizada);
  const argumentos: ArgumentosConexaoPostgres = {};

  const modoSsl = parsed.searchParams.get("sslmode");
  if (modoSsl !== null) {
    parsed.searchParams.delete("sslmode");
    if (modoSsl === "require" || modoSsl === "verify-ca" || modoSsl === "verify-full") {
      argumentos.ssl = { rejectUnauthorized: false };
    }
  }

  if (parsed.searchParams.has("channel_binding")) {
    parsed.searchParams.delete("channel_binding");
  }

  return {
    urlLimpa: parsed.toString(),
    argumentos,
  };
}

export function criarPoolPostgres(
  urlBanco: string,
  opcoesExtras: Partial<PoolConfig> = {},
): Pool {
  const { urlLimpa, argumentos } = prepararUrlEArgumentosPostgres(urlBanco);

  return new Pool({
    connectionString: urlLimpa,
    ssl: argumentos.ssl,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
    ...opcoesExtras,
  });
}
