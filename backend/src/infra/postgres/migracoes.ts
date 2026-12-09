import type { ExecutorSql } from "./repositorios.js";

export async function garantirEstruturaPostgres(executor: ExecutorSql): Promise<void> {
  await executor.query(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id VARCHAR(36) PRIMARY KEY,
      email VARCHAR(255) NOT NULL UNIQUE,
      nome VARCHAR(120) NOT NULL,
      iniciais VARCHAR(4) NOT NULL,
      foco VARCHAR(80) NOT NULL DEFAULT 'Trabalho e Projetos',
      bio VARCHAR(160) NOT NULL DEFAULT '',
      url_avatar TEXT NOT NULL DEFAULT '',
      tema_avatar VARCHAR(20) NOT NULL DEFAULT 'sapphire',
      senha_hash VARCHAR(255) NOT NULL DEFAULT '',
      pergunta_secreta VARCHAR(200) NOT NULL DEFAULT '',
      resposta_secreta_hash VARCHAR(255) NOT NULL DEFAULT '',
      fuso_horario VARCHAR(64) NOT NULL DEFAULT 'America/Sao_Paulo',
      aceitou_termos_em TIMESTAMPTZ NULL,
      versao_termos VARCHAR(20) NOT NULL DEFAULT '1.0',
      criado_em TIMESTAMPTZ NOT NULL,
      atualizado_em TIMESTAMPTZ NOT NULL
    )
  `);

  await executor.query(`
    CREATE INDEX IF NOT EXISTS ix_usuarios_email ON usuarios (email)
  `);

  await executor.query(`
    CREATE TABLE IF NOT EXISTS preferencias_usuario (
      usuario_id VARCHAR(36) PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
      notificar_lembretes BOOLEAN NOT NULL DEFAULT TRUE,
      modo_nao_perturbe BOOLEAN NOT NULL DEFAULT FALSE,
      antecedencia_minutos INTEGER NOT NULL DEFAULT 15,
      som_notificacao VARCHAR(20) NOT NULL DEFAULT 'suave',
      tela_inicial VARCHAR(60) NOT NULL DEFAULT 'Agenda por Horários',
      inicio_semana VARCHAR(15) NOT NULL DEFAULT 'segunda',
      duracao_padrao VARCHAR(20) NOT NULL DEFAULT '1h',
      ocultar_calendario BOOLEAN NOT NULL DEFAULT FALSE,
      expandir_subtarefas BOOLEAN NOT NULL DEFAULT TRUE
    )
  `);

  await executor.query(`
    CREATE TABLE IF NOT EXISTS sessoes_usuario (
      id VARCHAR(36) PRIMARY KEY,
      usuario_id VARCHAR(36) NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
      hash_refresh_token VARCHAR(64) NOT NULL UNIQUE,
      manter_conectado BOOLEAN NOT NULL DEFAULT TRUE,
      expira_em TIMESTAMPTZ NOT NULL,
      revogada_em TIMESTAMPTZ NULL,
      criado_em TIMESTAMPTZ NOT NULL
    )
  `);

  await executor.query(`
    CREATE INDEX IF NOT EXISTS ix_sessoes_usuario_usuario_id ON sessoes_usuario (usuario_id)
  `);

  await executor.query(`
    CREATE TABLE IF NOT EXISTS tarefas (
      id VARCHAR(36) PRIMARY KEY,
      usuario_id VARCHAR(36) NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
      data_agendada VARCHAR(10) NOT NULL,
      horario VARCHAR(5) NOT NULL,
      duracao VARCHAR(20) NOT NULL DEFAULT '1h',
      duracao_minutos INTEGER NOT NULL DEFAULT 60,
      dia_todo BOOLEAN NOT NULL DEFAULT FALSE,
      titulo VARCHAR(120) NOT NULL,
      descricao TEXT NOT NULL DEFAULT '',
      concluida BOOLEAN NOT NULL DEFAULT FALSE,
      criado_em TIMESTAMPTZ NOT NULL,
      atualizado_em TIMESTAMPTZ NOT NULL
    )
  `);

  await executor.query(`
    CREATE INDEX IF NOT EXISTS idx_tarefas_usuario_data ON tarefas (usuario_id, data_agendada)
  `);

  await executor.query(`
    CREATE TABLE IF NOT EXISTS subtarefas (
      id VARCHAR(36) PRIMARY KEY,
      tarefa_id VARCHAR(36) NOT NULL REFERENCES tarefas(id) ON DELETE CASCADE,
      titulo VARCHAR(160) NOT NULL,
      concluida BOOLEAN NOT NULL DEFAULT FALSE,
      posicao INTEGER NOT NULL DEFAULT 0
    )
  `);

  await executor.query(`
    ALTER TABLE preferencias_usuario DROP COLUMN IF EXISTS resumo_matinal
  `);

  await executor.query(`
    ALTER TABLE preferencias_usuario DROP COLUMN IF EXISTS notificar_compostas
  `);

  await executor.query(`
    ALTER TABLE subtarefas DROP COLUMN IF EXISTS tarefa_origem_id
  `);

  await executor.query(`
    ALTER TABLE tarefas ADD COLUMN IF NOT EXISTS dia_todo BOOLEAN NOT NULL DEFAULT FALSE
  `);

  await executor.query(`
    ALTER TABLE tarefas DROP COLUMN IF EXISTS bloqueada
  `);

  await executor.query(`
    ALTER TABLE preferencias_usuario DROP COLUMN IF EXISTS cor_fundo
  `);

  await executor.query(`
    ALTER TABLE preferencias_usuario DROP COLUMN IF EXISTS cor_destaque
  `);

  await executor.query(`
    CREATE INDEX IF NOT EXISTS ix_subtarefas_tarefa_id ON subtarefas (tarefa_id)
  `);
}
