export type TemaAvatar = "sapphire" | "graphite" | "silver" | "soft-blue";

export type SomNotificacao = "suave" | "cristal" | "silencioso";

export type InicioSemana = "segunda" | "domingo";

export interface UsuarioResumo {
  id: string;
  email: string;
  nome: string;
  iniciais: string;
  foco: string;
  bio: string;
  url_avatar: string;
  tema_avatar: TemaAvatar;
  pergunta_secreta?: string;
}

export interface PreferenciasUsuario {
  notificar_lembretes: boolean;
  modo_nao_perturbe: boolean;
  antecedencia_minutos: number;
  som_notificacao: SomNotificacao | string;
  tela_inicial: string;
  inicio_semana: InicioSemana;
  duracao_padrao: string;
  ocultar_calendario: boolean;
  expandir_subtarefas: boolean;
}

export interface RespostaAutenticacao {
  token_acesso: string;
  token_refresh: string;
  tipo_token: string;
  usuario: UsuarioResumo;
  preferencias: PreferenciasUsuario;
}

export interface RespostaPerguntaSecreta {
  email: string;
  pergunta_secreta: string;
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
  percentual_progresso: number;
  subtarefas: Subtarefa[];
}

export interface SubtarefaEntrada {
  id?: string | null;
  titulo: string;
  concluida: boolean;
}

export interface TarefaEntrada {
  titulo: string;
  descricao: string;
  data_agendada: string;
  dia_todo?: boolean;
  horario: string;
  duracao: string;
  concluida?: boolean;
  subtarefas: SubtarefaEntrada[];
}

export interface ResumoDia {
  total_ativas: number;
  concluidas_ativas: number;
  percentual_progresso: number;
  compostas_pendentes: number;
}

export interface AgendaDia {
  data_agendada: string;
  resumo: ResumoDia;
  tarefas: Tarefa[];
}

export interface MarcadorCalendario {
  data_agendada: string;
  total_tarefas: number;
  total_compostas: number;
  todas_concluidas: boolean;
}

export interface KpisGestao {
  total_ativas: number;
  pendentes: number;
  compostas: number;
  concluidas: number;
}

export interface GestaoTarefas {
  kpis: KpisGestao;
  itens: Tarefa[];
}

export interface EstatisticasPerfil {
  total_tarefas: number;
  compostas: number;
  concluidas: number;
}

export interface PerfilCompleto {
  usuario: UsuarioResumo;
  preferencias: PreferenciasUsuario;
  estatisticas: EstatisticasPerfil;
}

export interface ContaRecente {
  nome: string;
  email: string;
  iniciais: string;
}
