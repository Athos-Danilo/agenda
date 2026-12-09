import type { UnidadeTrabalho } from "../dominio/contratos.js";
import type { Tarefa } from "../dominio/entidades.js";

export interface ResumoDia {
  total_ativas: number;
  concluidas_ativas: number;
  percentual_progresso: number;
  compostas_pendentes: number;
}

export interface AgendaDoDia {
  data_agendada: string;
  resumo: ResumoDia;
  tarefas: Tarefa[];
}

export interface MarcadorDiaCalendario {
  data_agendada: string;
  total_tarefas: number;
  total_compostas: number;
  todas_concluidas: boolean;
}

export class ServicoAgenda {
  constructor(private readonly uow: UnidadeTrabalho) {}

  async obterAgendaDoDia(
    usuarioId: string,
    dataAgendada: string,
    busca: string = "",
  ): Promise<AgendaDoDia> {
    const todasDoDia = await this.uow.tarefas.listarPorData(usuarioId, dataAgendada);
    const resumo = this.calcularResumoDia(todasDoDia);
    const visiveis = this.filtrarTarefasDia(todasDoDia, busca);

    return {
      data_agendada: dataAgendada,
      resumo,
      tarefas: visiveis,
    };
  }

  async obterResumoMensal(
    usuarioId: string,
    ano: number,
    mes: number,
  ): Promise<Record<string, MarcadorDiaCalendario>> {
    const anoFormatado = String(ano).padStart(4, "0");
    const mesFormatado = String(mes).padStart(2, "0");
    const prefixo = `${anoFormatado}-${mesFormatado}-`;

    const tarefasMes = await this.uow.tarefas.listarPorMes(usuarioId, prefixo);
    const agrupado = new Map<string, Tarefa[]>();

    for (const tarefa of tarefasMes) {
      const lista = agrupado.get(tarefa.data_agendada) ?? [];
      lista.push(tarefa);
      agrupado.set(tarefa.data_agendada, lista);
    }

    const marcadores: Record<string, MarcadorDiaCalendario> = {};
    for (const [dataKey, lista] of agrupado.entries()) {
      const compostas = lista.filter((t) => t.subtarefas.length > 0).length;
      const todasFeitas = lista.length > 0 && lista.every((t) => t.concluida);

      marcadores[dataKey] = {
        data_agendada: dataKey,
        total_tarefas: lista.length,
        total_compostas: compostas,
        todas_concluidas: todasFeitas,
      };
    }

    return marcadores;
  }

  private calcularResumoDia(tarefas: Tarefa[]): ResumoDia {
    let totalAtivas = 0;
    let concluidasAtivas = 0;
    let compostasPendentes = 0;

    for (const t of tarefas) {
      totalAtivas += 1;
      if (t.concluida) {
        concluidasAtivas += 1;
      }
      if (t.subtarefas.length > 0 && !t.concluida) {
        compostasPendentes += 1;
      }
    }

    const percentual =
      totalAtivas > 0 ? Math.round((concluidasAtivas / totalAtivas) * 100) : 0;

    return {
      total_ativas: totalAtivas,
      concluidas_ativas: concluidasAtivas,
      percentual_progresso: percentual,
      compostas_pendentes: compostasPendentes,
    };
  }

  private filtrarTarefasDia(tarefas: Tarefa[], busca: string): Tarefa[] {
    const termo = busca.trim().toLowerCase();
    if (!termo) {
      return tarefas;
    }

    return tarefas.filter((t) => {
      const subtitulos = t.subtarefas.map((s) => s.titulo).join(" ");
      const textoCompleto = `${t.titulo} ${t.descricao} ${subtitulos}`.toLowerCase();
      return textoCompleto.includes(termo);
    });
  }
}
