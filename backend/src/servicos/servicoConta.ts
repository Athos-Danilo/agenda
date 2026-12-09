import crypto from "node:crypto";

import type {
  ArmazenamentoAvatar,
  RepositorioLogs,
  UnidadeTrabalho,
} from "../dominio/contratos.js";
import { ErroValidacao, NaoEncontradoErro } from "../nucleo/erros.js";

export interface BackupConta {
  exportedAt: string;
  account: {
    name: string;
    email: string;
    focus: string;
    bio: string;
  };
  preferences: Record<string, unknown>;
  tasksByDate: Record<string, Array<Record<string, unknown>>>;
}

export class ServicoConta {
  constructor(
    private readonly uow: UnidadeTrabalho,
    private readonly repoLogs: RepositorioLogs,
    private readonly armazenamento: ArmazenamentoAvatar,
  ) {}

  async exportarDados(usuarioId: string): Promise<BackupConta> {
    const usuario = await this.uow.perfil.buscarPorId(usuarioId);
    if (usuario === null) {
      throw new NaoEncontradoErro("Usuário não encontrado");
    }

    const preferencias = await this.uow.perfil.buscarPreferencias(usuarioId);
    const tarefas = await this.uow.tarefas.listarTodasDoUsuario(usuarioId);

    const tarefasPorData: Record<string, Array<Record<string, unknown>>> = {};
    for (const tarefa of tarefas) {
      const subtarefasJson = tarefa.subtarefas.map((s) => ({
        id: s.id,
        title: s.titulo,
        done: s.concluida,
      }));
      const itemJson = {
        id: tarefa.id,
        time: tarefa.horario,
        duration: tarefa.duracao,
        allDay: tarefa.dia_todo,
        title: tarefa.titulo,
        desc: tarefa.descricao,
        done: tarefa.concluida,
        subtasks: subtarefasJson,
      };
      if (!tarefasPorData[tarefa.data_agendada]) {
        tarefasPorData[tarefa.data_agendada] = [];
      }
      tarefasPorData[tarefa.data_agendada].push(itemJson);
    }

    await this.repoLogs.registrar({
      id: crypto.randomUUID(),
      usuario_id: usuarioId,
      acao: "backup_exportado",
      detalhes: { total_tarefas: tarefas.length },
      criado_em: new Date(),
    });

    return {
      exportedAt: new Date().toISOString(),
      account: {
        name: usuario.nome,
        email: usuario.email,
        focus: usuario.foco,
        bio: usuario.bio,
      },
      preferences: preferencias ? { ...preferencias } : {},
      tasksByDate: tarefasPorData,
    };
  }

  async apagarContaPermanentemente(usuarioId: string, confirmacao: string): Promise<void> {
    if (confirmacao.trim() !== "APAGAR") {
      throw new ErroValidacao("Digite APAGAR exatamente em maiúsculas para confirmar");
    }

    let urlAvatar = "";
    await this.uow.executarTransacao(async (repos) => {
      const usuario = await repos.perfil.buscarPorId(usuarioId);
      if (usuario === null) {
        throw new NaoEncontradoErro("Usuário não encontrado");
      }

      urlAvatar = usuario.url_avatar;
      await repos.sessoes.revogarTodasDoUsuario(usuarioId);
      await repos.perfil.removerUsuario(usuarioId);
    });

    // Remove tambem os logs vinculados no MongoDB e arquivo de avatar
    await this.repoLogs.removerPorUsuario(usuarioId);
    if (urlAvatar) {
      await this.armazenamento.removerAvatar(urlAvatar);
    }
  }
}
