import type { QueryResult, QueryResultRow } from "pg";

import type {
  RepositorioPerfil,
  RepositorioSessoes,
  RepositorioTarefas,
} from "../../dominio/contratos.js";
import type {
  PreferenciasUsuario,
  SessaoUsuario,
  Subtarefa,
  Tarefa,
  Usuario,
} from "../../dominio/entidades.js";
import type { TemaAvatar } from "../../dominio/enumeracoes.js";

export interface ExecutorSql {
  query<T extends QueryResultRow = QueryResultRow>(
    texto: string,
    params?: unknown[],
  ): Promise<QueryResult<T>>;
}

interface LinhaUsuario {
  id: string;
  email: string;
  nome: string;
  iniciais: string;
  foco: string;
  bio: string;
  url_avatar: string;
  tema_avatar: string;
  senha_hash: string;
  pergunta_secreta: string;
  resposta_secreta_hash: string;
  fuso_horario: string;
  aceitou_termos_em: Date | string | null;
  versao_termos: string;
  criado_em: Date | string;
  atualizado_em: Date | string;
}

interface LinhaPreferencias {
  usuario_id: string;
  notificar_lembretes: boolean;
  modo_nao_perturbe: boolean;
  antecedencia_minutos: number;
  som_notificacao: string;
  tela_inicial: string;
  inicio_semana: string;
  duracao_padrao: string;
  ocultar_calendario: boolean;
  expandir_subtarefas: boolean;
}

interface LinhaSessao {
  id: string;
  usuario_id: string;
  hash_refresh_token: string;
  manter_conectado: boolean;
  expira_em: Date | string;
  revogada_em: Date | string | null;
  criado_em: Date | string;
}

interface LinhaTarefa {
  id: string;
  usuario_id: string;
  data_agendada: string;
  horario: string;
  duracao: string;
  duracao_minutos: number;
  dia_todo: boolean;
  titulo: string;
  descricao: string;
  concluida: boolean;
  criado_em: Date | string;
  atualizado_em: Date | string;
}

interface LinhaSubtarefa {
  id: string;
  tarefa_id: string;
  titulo: string;
  concluida: boolean;
  posicao: number;
}

function paraDataUtc(valor: Date | string): Date {
  return valor instanceof Date ? valor : new Date(valor);
}

function paraDataUtcOpcional(valor: Date | string | null): Date | null {
  return valor === null ? null : paraDataUtc(valor);
}

function mapearUsuario(linha: LinhaUsuario): Usuario {
  return {
    id: linha.id,
    email: linha.email,
    nome: linha.nome,
    iniciais: linha.iniciais,
    foco: linha.foco,
    bio: linha.bio,
    url_avatar: linha.url_avatar,
    tema_avatar: linha.tema_avatar as TemaAvatar,
    senha_hash: linha.senha_hash,
    pergunta_secreta: linha.pergunta_secreta,
    resposta_secreta_hash: linha.resposta_secreta_hash,
    fuso_horario: linha.fuso_horario,
    aceitou_termos_em: paraDataUtcOpcional(linha.aceitou_termos_em),
    versao_termos: linha.versao_termos,
    criado_em: paraDataUtc(linha.criado_em),
    atualizado_em: paraDataUtc(linha.atualizado_em),
  };
}

function mapearPreferencias(linha: LinhaPreferencias): PreferenciasUsuario {
  return {
    usuario_id: linha.usuario_id,
    notificar_lembretes: Boolean(linha.notificar_lembretes),
    modo_nao_perturbe: Boolean(linha.modo_nao_perturbe),
    antecedencia_minutos: Number(linha.antecedencia_minutos),
    som_notificacao: linha.som_notificacao,
    tela_inicial: linha.tela_inicial,
    inicio_semana: linha.inicio_semana,
    duracao_padrao: linha.duracao_padrao,
    ocultar_calendario: Boolean(linha.ocultar_calendario),
    expandir_subtarefas: Boolean(linha.expandir_subtarefas),
  };
}

function mapearSubtarefa(linha: LinhaSubtarefa): Subtarefa {
  return {
    id: linha.id,
    tarefa_id: linha.tarefa_id,
    titulo: linha.titulo,
    concluida: Boolean(linha.concluida),
    posicao: Number(linha.posicao),
  };
}

function mapearTarefa(linha: LinhaTarefa, subtarefas: Subtarefa[]): Tarefa {
  return {
    id: linha.id,
    usuario_id: linha.usuario_id,
    data_agendada: linha.data_agendada,
    horario: linha.horario,
    duracao: linha.duracao,
    duracao_minutos: Number(linha.duracao_minutos),
    dia_todo: Boolean(linha.dia_todo),
    titulo: linha.titulo,
    descricao: linha.descricao,
    concluida: Boolean(linha.concluida),
    subtarefas,
    criado_em: paraDataUtc(linha.criado_em),
    atualizado_em: paraDataUtc(linha.atualizado_em),
  };
}

export class RepositorioPerfilPostgres implements RepositorioPerfil {
  constructor(private readonly db: ExecutorSql) {}

  async buscarPorId(usuarioId: string): Promise<Usuario | null> {
    const res = await this.db.query<LinhaUsuario>(
      "SELECT * FROM usuarios WHERE id = $1 LIMIT 1",
      [usuarioId],
    );
    return res.rows[0] ? mapearUsuario(res.rows[0]) : null;
  }

  async buscarPorEmail(email: string): Promise<Usuario | null> {
    const res = await this.db.query<LinhaUsuario>(
      "SELECT * FROM usuarios WHERE email = $1 LIMIT 1",
      [email.trim().toLowerCase()],
    );
    return res.rows[0] ? mapearUsuario(res.rows[0]) : null;
  }

  async criarUsuario(usuario: Usuario, preferencias: PreferenciasUsuario): Promise<Usuario> {
    const resUsuario = await this.db.query<LinhaUsuario>(
      `INSERT INTO usuarios (
        id, email, nome, iniciais, foco, bio, url_avatar, tema_avatar,
        senha_hash, pergunta_secreta, resposta_secreta_hash, fuso_horario,
        aceitou_termos_em, versao_termos, criado_em, atualizado_em
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8,
        $9, $10, $11, $12,
        $13, $14, $15, $16
      ) RETURNING *`,
      [
        usuario.id,
        usuario.email.toLowerCase(),
        usuario.nome,
        usuario.iniciais,
        usuario.foco,
        usuario.bio,
        usuario.url_avatar,
        usuario.tema_avatar,
        usuario.senha_hash,
        usuario.pergunta_secreta,
        usuario.resposta_secreta_hash,
        usuario.fuso_horario,
        usuario.aceitou_termos_em,
        usuario.versao_termos,
        usuario.criado_em,
        usuario.atualizado_em,
      ],
    );

    await this.salvarPreferencias(preferencias);
    return mapearUsuario(resUsuario.rows[0]);
  }

  async atualizarUsuario(usuario: Usuario): Promise<Usuario> {
    const atualizadoEm = new Date();
    const res = await this.db.query<LinhaUsuario>(
      `UPDATE usuarios SET
        email = $2,
        nome = $3,
        iniciais = $4,
        foco = $5,
        bio = $6,
        url_avatar = $7,
        tema_avatar = $8,
        senha_hash = $9,
        pergunta_secreta = $10,
        resposta_secreta_hash = $11,
        fuso_horario = $12,
        aceitou_termos_em = $13,
        atualizado_em = $14
      WHERE id = $1
      RETURNING *`,
      [
        usuario.id,
        usuario.email.toLowerCase(),
        usuario.nome,
        usuario.iniciais,
        usuario.foco,
        usuario.bio,
        usuario.url_avatar,
        usuario.tema_avatar,
        usuario.senha_hash,
        usuario.pergunta_secreta,
        usuario.resposta_secreta_hash,
        usuario.fuso_horario,
        usuario.aceitou_termos_em,
        atualizadoEm,
      ],
    );
    return mapearUsuario(res.rows[0]);
  }

  async buscarPreferencias(usuarioId: string): Promise<PreferenciasUsuario | null> {
    const res = await this.db.query<LinhaPreferencias>(
      "SELECT * FROM preferencias_usuario WHERE usuario_id = $1 LIMIT 1",
      [usuarioId],
    );
    return res.rows[0] ? mapearPreferencias(res.rows[0]) : null;
  }

  async salvarPreferencias(preferencias: PreferenciasUsuario): Promise<PreferenciasUsuario> {
    const res = await this.db.query<LinhaPreferencias>(
      `INSERT INTO preferencias_usuario (
        usuario_id, notificar_lembretes,
        modo_nao_perturbe, antecedencia_minutos, som_notificacao, tela_inicial,
        inicio_semana, duracao_padrao, ocultar_calendario, expandir_subtarefas
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10
      )
      ON CONFLICT (usuario_id) DO UPDATE SET
        notificar_lembretes = EXCLUDED.notificar_lembretes,
        modo_nao_perturbe = EXCLUDED.modo_nao_perturbe,
        antecedencia_minutos = EXCLUDED.antecedencia_minutos,
        som_notificacao = EXCLUDED.som_notificacao,
        tela_inicial = EXCLUDED.tela_inicial,
        inicio_semana = EXCLUDED.inicio_semana,
        duracao_padrao = EXCLUDED.duracao_padrao,
        ocultar_calendario = EXCLUDED.ocultar_calendario,
        expandir_subtarefas = EXCLUDED.expandir_subtarefas
      RETURNING *`,
      [
        preferencias.usuario_id,
        preferencias.notificar_lembretes,
        preferencias.modo_nao_perturbe,
        preferencias.antecedencia_minutos,
        preferencias.som_notificacao,
        preferencias.tela_inicial,
        preferencias.inicio_semana,
        preferencias.duracao_padrao,
        preferencias.ocultar_calendario,
        preferencias.expandir_subtarefas,
      ],
    );
    return mapearPreferencias(res.rows[0]);
  }

  async removerUsuario(usuarioId: string): Promise<void> {
    await this.db.query("DELETE FROM usuarios WHERE id = $1", [usuarioId]);
  }
}

export class RepositorioSessoesPostgres implements RepositorioSessoes {
  constructor(private readonly db: ExecutorSql) {}

  async salvarSessao(sessao: SessaoUsuario): Promise<void> {
    await this.db.query(
      `INSERT INTO sessoes_usuario (
        id, usuario_id, hash_refresh_token, manter_conectado, expira_em, revogada_em, criado_em
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        sessao.id,
        sessao.usuario_id,
        sessao.hash_refresh_token,
        sessao.manter_conectado,
        sessao.expira_em,
        sessao.revogada_em,
        sessao.criado_em,
      ],
    );
  }

  async buscarAtivaPorHash(hashToken: string): Promise<SessaoUsuario | null> {
    const res = await this.db.query<LinhaSessao>(
      `SELECT * FROM sessoes_usuario
       WHERE hash_refresh_token = $1 AND revogada_em IS NULL
       LIMIT 1`,
      [hashToken],
    );
    const linha = res.rows[0];
    if (!linha) {
      return null;
    }

    const expiraEm = paraDataUtc(linha.expira_em);
    if (expiraEm.getTime() <= Date.now()) {
      return null;
    }

    return {
      id: linha.id,
      usuario_id: linha.usuario_id,
      hash_refresh_token: linha.hash_refresh_token,
      manter_conectado: Boolean(linha.manter_conectado),
      expira_em: expiraEm,
      revogada_em: paraDataUtcOpcional(linha.revogada_em),
      criado_em: paraDataUtc(linha.criado_em),
    };
  }

  async revogarSessao(sessaoId: string): Promise<void> {
    await this.db.query(
      "UPDATE sessoes_usuario SET revogada_em = $2 WHERE id = $1",
      [sessaoId, new Date()],
    );
  }

  async revogarTodasDoUsuario(usuarioId: string): Promise<void> {
    await this.db.query(
      "UPDATE sessoes_usuario SET revogada_em = $2 WHERE usuario_id = $1 AND revogada_em IS NULL",
      [usuarioId, new Date()],
    );
  }
}

export class RepositorioTarefasPostgres implements RepositorioTarefas {
  constructor(private readonly db: ExecutorSql) {}

  private async carregarSubtarefasPorTarefas(
    idsTarefas: string[],
  ): Promise<Map<string, Subtarefa[]>> {
    const mapa = new Map<string, Subtarefa[]>();
    if (idsTarefas.length === 0) {
      return mapa;
    }

    const res = await this.db.query<LinhaSubtarefa>(
      "SELECT * FROM subtarefas WHERE tarefa_id = ANY($1::varchar[]) ORDER BY posicao ASC",
      [idsTarefas],
    );

    for (const linha of res.rows) {
      const lista = mapa.get(linha.tarefa_id) ?? [];
      lista.push(mapearSubtarefa(linha));
      mapa.set(linha.tarefa_id, lista);
    }
    return mapa;
  }

  private async hidratarLista(linhas: LinhaTarefa[]): Promise<Tarefa[]> {
    const ids = linhas.map((l) => l.id);
    const mapaSubtarefas = await this.carregarSubtarefasPorTarefas(ids);
    return linhas.map((linha) => mapearTarefa(linha, mapaSubtarefas.get(linha.id) ?? []));
  }

  private async inserirSubtarefas(tarefaId: string, etapas: Subtarefa[]): Promise<void> {
    for (let pos = 0; pos < etapas.length; pos += 1) {
      const etapa = etapas[pos];
      await this.db.query(
        `INSERT INTO subtarefas (id, tarefa_id, titulo, concluida, posicao)
         VALUES ($1, $2, $3, $4, $5)`,
        [etapa.id, tarefaId, etapa.titulo, etapa.concluida, pos],
      );
    }
  }

  async buscarPorId(tarefaId: string, usuarioId: string): Promise<Tarefa | null> {
    const res = await this.db.query<LinhaTarefa>(
      "SELECT * FROM tarefas WHERE id = $1 AND usuario_id = $2 LIMIT 1",
      [tarefaId, usuarioId],
    );
    if (!res.rows[0]) {
      return null;
    }
    const lista = await this.hidratarLista([res.rows[0]]);
    return lista[0];
  }

  async listarPorData(usuarioId: string, dataAgendada: string): Promise<Tarefa[]> {
    const res = await this.db.query<LinhaTarefa>(
      `SELECT * FROM tarefas
       WHERE usuario_id = $1 AND data_agendada = $2
       ORDER BY dia_todo DESC, horario ASC, criado_em ASC`,
      [usuarioId, dataAgendada],
    );
    return this.hidratarLista(res.rows);
  }

  async listarPorMes(usuarioId: string, prefixoMes: string): Promise<Tarefa[]> {
    const res = await this.db.query<LinhaTarefa>(
      `SELECT * FROM tarefas
       WHERE usuario_id = $1 AND data_agendada LIKE $2
       ORDER BY data_agendada ASC, dia_todo DESC, horario ASC, criado_em ASC`,
      [usuarioId, `${prefixoMes}%`],
    );
    return this.hidratarLista(res.rows);
  }

  async listarTodasDoUsuario(usuarioId: string): Promise<Tarefa[]> {
    const res = await this.db.query<LinhaTarefa>(
      `SELECT * FROM tarefas
       WHERE usuario_id = $1
       ORDER BY data_agendada ASC, dia_todo DESC, horario ASC, criado_em ASC`,
      [usuarioId],
    );
    return this.hidratarLista(res.rows);
  }

  async criarTarefa(tarefa: Tarefa): Promise<Tarefa> {
    await this.db.query(
      `INSERT INTO tarefas (
        id, usuario_id, data_agendada, horario, duracao, duracao_minutos, dia_todo,
        titulo, descricao, concluida, criado_em, atualizado_em
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
      [
        tarefa.id,
        tarefa.usuario_id,
        tarefa.data_agendada,
        tarefa.horario,
        tarefa.duracao,
        tarefa.duracao_minutos,
        tarefa.dia_todo,
        tarefa.titulo,
        tarefa.descricao,
        tarefa.concluida,
        tarefa.criado_em,
        tarefa.atualizado_em,
      ],
    );

    await this.inserirSubtarefas(tarefa.id, tarefa.subtarefas);
    const recarregada = await this.buscarPorId(tarefa.id, tarefa.usuario_id);
    if (!recarregada) {
      throw new Error("Falha ao recarregar tarefa criada");
    }
    return recarregada;
  }

  async atualizarTarefa(tarefa: Tarefa): Promise<Tarefa> {
    const atualizadoEm = new Date();
    await this.db.query(
      `UPDATE tarefas SET
        data_agendada = $3,
        horario = $4,
        duracao = $5,
        duracao_minutos = $6,
        dia_todo = $7,
        titulo = $8,
        descricao = $9,
        concluida = $10,
        atualizado_em = $11
      WHERE id = $1 AND usuario_id = $2`,
      [
        tarefa.id,
        tarefa.usuario_id,
        tarefa.data_agendada,
        tarefa.horario,
        tarefa.duracao,
        tarefa.duracao_minutos,
        tarefa.dia_todo,
        tarefa.titulo,
        tarefa.descricao,
        tarefa.concluida,
        atualizadoEm,
      ],
    );

    await this.db.query("DELETE FROM subtarefas WHERE tarefa_id = $1", [tarefa.id]);
    await this.inserirSubtarefas(tarefa.id, tarefa.subtarefas);

    const recarregada = await this.buscarPorId(tarefa.id, tarefa.usuario_id);
    if (!recarregada) {
      throw new Error("Falha ao recarregar tarefa atualizada");
    }
    return recarregada;
  }

  async removerTarefa(tarefaId: string, usuarioId: string): Promise<boolean> {
    const res = await this.db.query(
      "DELETE FROM tarefas WHERE id = $1 AND usuario_id = $2",
      [tarefaId, usuarioId],
    );
    return (res.rowCount ?? 0) > 0;
  }

  async atualizarSubtarefa(subtarefa: Subtarefa): Promise<Subtarefa> {
    const res = await this.db.query<LinhaSubtarefa>(
      `UPDATE subtarefas
       SET titulo = $2, concluida = $3, posicao = $4
       WHERE id = $1
       RETURNING *`,
      [subtarefa.id, subtarefa.titulo, subtarefa.concluida, subtarefa.posicao],
    );
    return mapearSubtarefa(res.rows[0]);
  }
}
