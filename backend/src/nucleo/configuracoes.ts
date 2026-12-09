import dotenv from "dotenv";

export interface Configuracoes {
  app_env: string;
  porta: number;
  storage_mode: string;
  chave_secreta: string;
  origens_cors: string;
  database_url: string;
  direct_database_url: string;
  mongodb_uri: string;
  mongodb_db: string;
  pasta_uploads: string;
  expiracao_access_minutos: number;
  expiracao_refresh_dias_curto: number;
  expiracao_refresh_dias_longo: number;
}

export function obterListaOrigensCors(origensCors: string): string[] {
  const lista: string[] = [];
  for (const item of origensCors.split(",")) {
    const limpo = item.trim();
    if (limpo) {
      lista.push(limpo);
    }
  }
  return lista;
}

export function criarConfiguracoes(sobrescritas: Partial<Configuracoes> = {}): Configuracoes {
  dotenv.config();

  return {
    app_env: process.env.APP_ENV || "development",
    porta: Number(process.env.PORT || 8000),
    storage_mode: process.env.STORAGE_MODE || "local",
    chave_secreta:
      process.env.CHAVE_SECRETA || "chave-local-desenvolvimento-trocar-em-producao-32bytes",
    origens_cors: process.env.ORIGENS_CORS || "http://localhost:5173,http://127.0.0.1:5173",
    database_url:
      process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/tarefas_db",
    direct_database_url:
      process.env.DIRECT_DATABASE_URL ||
      process.env.DATABASE_URL ||
      "postgresql://postgres:postgres@localhost:5432/tarefas_db",
    mongodb_uri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017",
    mongodb_db: process.env.MONGODB_DB || "tarefas_eventos",
    pasta_uploads: process.env.PASTA_UPLOADS || "uploads",
    expiracao_access_minutos: Number(process.env.EXPIRACAO_ACCESS_MINUTOS || 30),
    expiracao_refresh_dias_curto: Number(process.env.EXPIRACAO_REFRESH_DIAS_CURTO || 1),
    expiracao_refresh_dias_longo: Number(process.env.EXPIRACAO_REFRESH_DIAS_LONGO || 30),
    ...sobrescritas,
  };
}
