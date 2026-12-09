import type { TemaAvatar } from "./enumeracoes.js";

export interface PreferenciasUsuario {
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

export interface Usuario {
  id: string;
  email: string;
  nome: string;
  iniciais: string;
  foco: string;
  bio: string;
  url_avatar: string;
  tema_avatar: TemaAvatar;
  senha_hash: string;
  pergunta_secreta: string;
  resposta_secreta_hash: string;
  fuso_horario: string;
  aceitou_termos_em: Date | null;
  versao_termos: string;
  criado_em: Date;
  atualizado_em: Date;
}

export interface Subtarefa {
  id: string;
  tarefa_id: string;
  titulo: string;
  concluida: boolean;
  posicao: number;
}

export interface Tarefa {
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
  subtarefas: Subtarefa[];
  criado_em: Date;
  atualizado_em: Date;
}

export interface SessaoUsuario {
  id: string;
  usuario_id: string;
  hash_refresh_token: string;
  manter_conectado: boolean;
  expira_em: Date;
  revogada_em: Date | null;
  criado_em: Date;
}

export interface LogAtividade {
  id: string;
  usuario_id: string;
  acao: string;
  detalhes: Record<string, unknown>;
  criado_em: Date;
}

export function criarPreferenciasPadrao(
  usuarioId: string,
  parciais: Partial<PreferenciasUsuario> = {},
): PreferenciasUsuario {
  return {
    usuario_id: usuarioId,
    notificar_lembretes: true,
    modo_nao_perturbe: false,
    antecedencia_minutos: 15,
    som_notificacao: "suave",
    tela_inicial: "Agenda por Horários",
    inicio_semana: "segunda",
    duracao_padrao: "1h",
    ocultar_calendario: false,
    expandir_subtarefas: true,
    ...parciais,
  };
}

export function criarUsuarioPadrao(
  dados: Pick<Usuario, "id" | "email" | "nome" | "iniciais"> & Partial<Usuario>,
): Usuario {
  const agora = new Date();
  return {
    foco: "Trabalho e Projetos",
    bio: "",
    url_avatar: "",
    tema_avatar: "sapphire",
    senha_hash: "",
    pergunta_secreta: "",
    resposta_secreta_hash: "",
    fuso_horario: "America/Sao_Paulo",
    aceitou_termos_em: null,
    versao_termos: "1.0",
    criado_em: agora,
    atualizado_em: agora,
    ...dados,
  };
}

export function calcularPercentualTarefa(tarefa: Tarefa): number {
  const total = tarefa.subtarefas.length;
  if (total === 0) {
    return tarefa.concluida ? 100 : 0;
  }
  let concluidas = 0;
  for (const item of tarefa.subtarefas) {
    if (item.concluida) {
      concluidas += 1;
    }
  }
  return Math.round((concluidas / total) * 100);
}
