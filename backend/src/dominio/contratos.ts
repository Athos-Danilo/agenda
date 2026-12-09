import type {
  LogAtividade,
  PreferenciasUsuario,
  SessaoUsuario,
  Subtarefa,
  Tarefa,
  Usuario,
} from "./entidades.js";

export interface RepositorioPerfil {
  buscarPorId(usuarioId: string): Promise<Usuario | null>;
  buscarPorEmail(email: string): Promise<Usuario | null>;
  criarUsuario(usuario: Usuario, preferencias: PreferenciasUsuario): Promise<Usuario>;
  atualizarUsuario(usuario: Usuario): Promise<Usuario>;
  buscarPreferencias(usuarioId: string): Promise<PreferenciasUsuario | null>;
  salvarPreferencias(preferencias: PreferenciasUsuario): Promise<PreferenciasUsuario>;
  removerUsuario(usuarioId: string): Promise<void>;
}

export interface RepositorioSessoes {
  salvarSessao(sessao: SessaoUsuario): Promise<void>;
  buscarAtivaPorHash(hashToken: string): Promise<SessaoUsuario | null>;
  revogarSessao(sessaoId: string): Promise<void>;
  revogarTodasDoUsuario(usuarioId: string): Promise<void>;
}

export interface RepositorioTarefas {
  buscarPorId(tarefaId: string, usuarioId: string): Promise<Tarefa | null>;
  listarPorData(usuarioId: string, dataAgendada: string): Promise<Tarefa[]>;
  listarPorMes(usuarioId: string, prefixoMes: string): Promise<Tarefa[]>;
  listarTodasDoUsuario(usuarioId: string): Promise<Tarefa[]>;
  criarTarefa(tarefa: Tarefa): Promise<Tarefa>;
  atualizarTarefa(tarefa: Tarefa): Promise<Tarefa>;
  removerTarefa(tarefaId: string, usuarioId: string): Promise<boolean>;
  atualizarSubtarefa(subtarefa: Subtarefa): Promise<Subtarefa>;
}

export interface RepositoriosSql {
  perfil: RepositorioPerfil;
  sessoes: RepositorioSessoes;
  tarefas: RepositorioTarefas;
}

export interface UnidadeTrabalho extends RepositoriosSql {
  executarTransacao<T>(trabalho: (repos: RepositoriosSql) => Promise<T>): Promise<T>;
}

export interface RepositorioLogs {
  registrar(log: LogAtividade): Promise<void>;
  listarRecentes(usuarioId: string, limite?: number): Promise<LogAtividade[]>;
  removerPorUsuario(usuarioId: string): Promise<number>;
}

export interface ArmazenamentoAvatar {
  salvarAvatar(usuarioId: string, conteudoBytes: Buffer, tipoConteudo: string): Promise<string>;
  removerAvatar(urlAvatar: string): Promise<void>;
}
