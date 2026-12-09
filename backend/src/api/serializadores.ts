import {
  type PreferenciasUsuario,
  type Tarefa,
  type Usuario,
  calcularPercentualTarefa,
} from "../dominio/entidades.js";

export function montarUsuarioSaida(usuario: Usuario) {
  return {
    id: usuario.id,
    email: usuario.email,
    nome: usuario.nome,
    iniciais: usuario.iniciais,
    foco: usuario.foco,
    bio: usuario.bio,
    url_avatar: usuario.url_avatar,
    tema_avatar: usuario.tema_avatar,
    pergunta_secreta: usuario.pergunta_secreta,
  };
}

export function montarPreferenciasSaida(pref: PreferenciasUsuario) {
  return {
    notificar_lembretes: pref.notificar_lembretes,
    modo_nao_perturbe: pref.modo_nao_perturbe,
    antecedencia_minutos: pref.antecedencia_minutos,
    som_notificacao: pref.som_notificacao,
    tela_inicial: pref.tela_inicial,
    inicio_semana: pref.inicio_semana,
    duracao_padrao: pref.duracao_padrao,
    ocultar_calendario: pref.ocultar_calendario,
    expandir_subtarefas: pref.expandir_subtarefas,
  };
}

export function montarTarefaSaida(tarefa: Tarefa) {
  return {
    id: tarefa.id,
    usuario_id: tarefa.usuario_id,
    data_agendada: tarefa.data_agendada,
    horario: tarefa.horario,
    duracao: tarefa.duracao,
    duracao_minutos: tarefa.duracao_minutos,
    dia_todo: tarefa.dia_todo,
    titulo: tarefa.titulo,
    descricao: tarefa.descricao,
    concluida: tarefa.concluida,
    percentual_progresso: calcularPercentualTarefa(tarefa),
    subtarefas: tarefa.subtarefas.map((s) => ({
      id: s.id,
      tarefa_id: s.tarefa_id,
      titulo: s.titulo,
      concluida: s.concluida,
      posicao: s.posicao,
    })),
  };
}
