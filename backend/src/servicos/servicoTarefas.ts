import crypto from "node:crypto";

import type { RepositorioLogs, RepositoriosSql, UnidadeTrabalho } from "../dominio/contratos.js";
import type { Subtarefa, Tarefa } from "../dominio/entidades.js";
import { ConflitoErro, ErroValidacao, NaoEncontradoErro } from "../nucleo/erros.js";

export function converterDuracaoEmMinutos(duracao: string): number {
  const tabela: Record<string, number> = {
    "30min": 30,
    "45min": 45,
    "1h": 60,
    "1h 15m": 75,
    "1h 30m": 90,
    "2h": 120,
    "3h": 180,
  };
  const limpo = duracao.trim().toLowerCase();
  return tabela[limpo] ?? 60;
}

function converterHorarioEmMinutos(horario: string): number {
  const [horasTexto, minutosTexto] = horario.split(":");
  const horas = Number(horasTexto);
  const minutos = Number(minutosTexto);
  if (
    !Number.isInteger(horas) ||
    !Number.isInteger(minutos) ||
    horas < 0 ||
    horas > 23 ||
    minutos < 0 ||
    minutos > 59
  ) {
    throw new ErroValidacao("Informe um horário válido entre 00:00 e 23:59");
  }
  return horas * 60 + minutos;
}

function formatarMinutosEmHorario(totalMinutos: number): string {
  if (totalMinutos === 24 * 60) {
    return "24:00";
  }
  const normalizado = ((totalMinutos % (24 * 60)) + 24 * 60) % (24 * 60);
  const horas = Math.floor(normalizado / 60);
  const minutos = normalizado % 60;
  return `${String(horas).padStart(2, "0")}:${String(minutos).padStart(2, "0")}`;
}

export interface DadosSubtarefaEntrada {
  id?: string | null;
  titulo: string;
  concluida?: boolean;
}

export interface DadosCriacaoTarefa {
  titulo: string;
  data_agendada: string;
  dia_todo?: boolean;
  horario?: string;
  duracao?: string;
  descricao?: string;
  concluida?: boolean;
  subtarefas?: DadosSubtarefaEntrada[];
}

function normalizarTempoTarefa(dados: DadosCriacaoTarefa): {
  diaTodo: boolean;
  horario: string;
  duracao: string;
  duracaoMinutos: number;
} {
  if (dados.dia_todo) {
    return {
      diaTodo: true,
      horario: "00:00",
      duracao: "Dia todo",
      duracaoMinutos: 0,
    };
  }
  const horario = (dados.horario || "").trim();
  converterHorarioEmMinutos(horario);
  const duracao = dados.duracao || "1h";
  return {
    diaTodo: false,
    horario,
    duracao,
    duracaoMinutos: converterDuracaoEmMinutos(duracao),
  };
}

export interface FiltrosGestao {
  kpi?: string;
  status?: string;
  somente_compostas?: boolean;
  busca?: string;
  ordenacao?: string;
}

export interface KpisGestao {
  total_ativas: number;
  pendentes: number;
  compostas: number;
  concluidas: number;
}

export interface ResultadoGestao {
  kpis: KpisGestao;
  itens: Tarefa[];
}

function montarListaSubtarefas(tarefaId: string, entrada: DadosSubtarefaEntrada[] = []): Subtarefa[] {
  const etapas: Subtarefa[] = [];
  for (const item of entrada) {
    const tituloEtapa = item.titulo.trim();
    if (!tituloEtapa) {
      continue;
    }
    etapas.push({
      id: item.id || crypto.randomUUID(),
      tarefa_id: tarefaId,
      titulo: tituloEtapa,
      concluida: Boolean(item.concluida),
      posicao: etapas.length,
    });
  }
  return etapas;
}

export class ServicoTarefas {
  constructor(
    private readonly uow: UnidadeTrabalho,
    private readonly repoLogs: RepositorioLogs,
  ) {}

  async buscarPorId(usuarioId: string, tarefaId: string): Promise<Tarefa> {
    const tarefa = await this.uow.tarefas.buscarPorId(tarefaId, usuarioId);
    if (tarefa === null) {
      throw new NaoEncontradoErro("Tarefa não encontrada");
    }
    return tarefa;
  }

  async criarTarefa(usuarioId: string, dados: DadosCriacaoTarefa): Promise<Tarefa> {
    const tituloLimpo = dados.titulo.trim();
    if (!tituloLimpo) {
      throw new ErroValidacao("Digite um título para salvar a tarefa");
    }

    const tarefaId = crypto.randomUUID();
    const tempo = normalizarTempoTarefa(dados);
    const agora = new Date();

    const tarefa: Tarefa = {
      id: tarefaId,
      usuario_id: usuarioId,
      data_agendada: dados.data_agendada,
      horario: tempo.horario,
      duracao: tempo.duracao,
      duracao_minutos: tempo.duracaoMinutos,
      dia_todo: tempo.diaTodo,
      titulo: tituloLimpo,
      descricao: (dados.descricao || "").trim(),
      concluida: Boolean(dados.concluida),
      subtarefas: montarListaSubtarefas(tarefaId, dados.subtarefas),
      criado_em: agora,
      atualizado_em: agora,
    };

    const criada = await this.uow.executarTransacao(async (repos) => {
      if (!tempo.diaTodo) {
        await this.verificarConflitoHorario(
          repos,
          usuarioId,
          dados.data_agendada,
          tempo.horario,
          tempo.duracaoMinutos,
        );
      }
      return repos.tarefas.criarTarefa(tarefa);
    });

    await this.repoLogs.registrar({
      id: crypto.randomUUID(),
      usuario_id: usuarioId,
      acao: "tarefa_criada",
      detalhes: { tarefa_id: criada.id, titulo: criada.titulo },
      criado_em: new Date(),
    });

    return criada;
  }

  async editarTarefa(
    usuarioId: string,
    tarefaId: string,
    dados: DadosCriacaoTarefa,
  ): Promise<Tarefa> {
    const tituloLimpo = dados.titulo.trim();
    if (!tituloLimpo) {
      throw new ErroValidacao("Digite um título para salvar a tarefa");
    }

    const tempo = normalizarTempoTarefa(dados);

    const atualizada = await this.uow.executarTransacao(async (repos) => {
      const tarefa = await repos.tarefas.buscarPorId(tarefaId, usuarioId);
      if (tarefa === null) {
        throw new NaoEncontradoErro("Tarefa não encontrada");
      }

      if (!tempo.diaTodo) {
        await this.verificarConflitoHorario(
          repos,
          usuarioId,
          dados.data_agendada,
          tempo.horario,
          tempo.duracaoMinutos,
          tarefaId,
        );
      }

      tarefa.titulo = tituloLimpo;
      tarefa.descricao = (dados.descricao || "").trim();
      tarefa.data_agendada = dados.data_agendada;
      tarefa.horario = tempo.horario;
      tarefa.duracao = tempo.duracao;
      tarefa.duracao_minutos = tempo.duracaoMinutos;
      tarefa.dia_todo = tempo.diaTodo;
      tarefa.concluida = Boolean(dados.concluida);
      tarefa.subtarefas = montarListaSubtarefas(tarefa.id, dados.subtarefas);

      return repos.tarefas.atualizarTarefa(tarefa);
    });

    await this.repoLogs.registrar({
      id: crypto.randomUUID(),
      usuario_id: usuarioId,
      acao: "tarefa_editada",
      detalhes: { tarefa_id: atualizada.id },
      criado_em: new Date(),
    });

    return atualizada;
  }

  async alternarConclusao(usuarioId: string, tarefaId: string): Promise<Tarefa> {
    return this.uow.executarTransacao(async (repos) => {
      const tarefa = await repos.tarefas.buscarPorId(tarefaId, usuarioId);
      if (tarefa === null) {
        throw new NaoEncontradoErro("Tarefa não encontrada");
      }

      const novoEstado = !tarefa.concluida;
      tarefa.concluida = novoEstado;

      // Ao concluir ou reabrir uma tarefa composta na agenda, sincroniza todas as etapas juntas
      if (tarefa.subtarefas.length > 0) {
        for (const etapa of tarefa.subtarefas) {
          etapa.concluida = novoEstado;
        }
      }

      return repos.tarefas.atualizarTarefa(tarefa);
    });
  }

  async atualizarSubtarefa(
    usuarioId: string,
    tarefaId: string,
    subtarefaId: string,
    concluida?: boolean | null,
  ): Promise<Tarefa> {
    return this.uow.executarTransacao(async (repos) => {
      const tarefa = await repos.tarefas.buscarPorId(tarefaId, usuarioId);
      if (tarefa === null) {
        throw new NaoEncontradoErro("Tarefa não encontrada");
      }

      const etapaAlvo = tarefa.subtarefas.find((item) => item.id === subtarefaId);
      if (!etapaAlvo) {
        throw new NaoEncontradoErro("Subtarefa não encontrada");
      }

      if (concluida !== undefined && concluida !== null) {
        etapaAlvo.concluida = concluida;
      }

      await repos.tarefas.atualizarSubtarefa(etapaAlvo);

      const todasFeitas =
        tarefa.subtarefas.length > 0 && tarefa.subtarefas.every((s) => s.concluida);
      tarefa.concluida = todasFeitas;

      return repos.tarefas.atualizarTarefa(tarefa);
    });
  }

  async excluirTarefa(usuarioId: string, tarefaId: string): Promise<void> {
    await this.uow.executarTransacao(async (repos) => {
      const removida = await repos.tarefas.removerTarefa(tarefaId, usuarioId);
      if (!removida) {
        throw new NaoEncontradoErro("Tarefa não encontrada");
      }
    });

    await this.repoLogs.registrar({
      id: crypto.randomUUID(),
      usuario_id: usuarioId,
      acao: "tarefa_excluida",
      detalhes: { tarefa_id: tarefaId },
      criado_em: new Date(),
    });
  }

  async listarGestao(usuarioId: string, filtros: FiltrosGestao = {}): Promise<ResultadoGestao> {
    const {
      kpi = "all",
      status = "all",
      somente_compostas = false,
      busca = "",
      ordenacao = "date",
    } = filtros;

    const todas = await this.uow.tarefas.listarTodasDoUsuario(usuarioId);
    const kpis = this.calcularKpis(todas);
    const termo = busca.trim().toLowerCase();

    const filtradas: Tarefa[] = [];
    for (const tarefa of todas) {
      const ehComposta = tarefa.subtarefas.length > 0;

      if (kpi === "pending" && tarefa.concluida) {
        continue;
      }
      if (kpi === "composite" && !ehComposta) {
        continue;
      }
      if (kpi === "done" && !tarefa.concluida) {
        continue;
      }

      if (status === "pending" && tarefa.concluida) {
        continue;
      }
      if (status === "done" && !tarefa.concluida) {
        continue;
      }
      if (somente_compostas && !ehComposta) {
        continue;
      }

      if (termo && !this.combinaBusca(tarefa, termo)) {
        continue;
      }

      filtradas.push(tarefa);
    }

    if (ordenacao === "title") {
      filtradas.sort((a, b) => {
        const tA = a.titulo.toLowerCase();
        const tB = b.titulo.toLowerCase();
        return tA < tB ? -1 : tA > tB ? 1 : 0;
      });
    } else {
      filtradas.sort((a, b) => {
        if (a.data_agendada !== b.data_agendada) {
          return a.data_agendada < b.data_agendada ? -1 : 1;
        }
        if (a.dia_todo !== b.dia_todo) {
          return a.dia_todo ? -1 : 1;
        }
        if (a.horario !== b.horario) {
          return a.horario < b.horario ? -1 : 1;
        }
        return a.criado_em.getTime() - b.criado_em.getTime();
      });
    }

    return { kpis, itens: filtradas };
  }

  private async verificarConflitoHorario(
    repos: RepositoriosSql,
    usuarioId: string,
    dataAgendada: string,
    horario: string,
    duracaoMinutos: number,
    tarefaIgnoradaId?: string,
  ): Promise<void> {
    const inicioNovo = converterHorarioEmMinutos(horario);
    const fimNovo = inicioNovo + duracaoMinutos;
    const tarefasDoDia = await repos.tarefas.listarPorData(usuarioId, dataAgendada);

    for (const existente of tarefasDoDia) {
      if (existente.dia_todo || (tarefaIgnoradaId && existente.id === tarefaIgnoradaId)) {
        continue;
      }

      const inicioExistente = converterHorarioEmMinutos(existente.horario);
      const duracaoExistente =
        existente.duracao_minutos > 0
          ? existente.duracao_minutos
          : converterDuracaoEmMinutos(existente.duracao);
      const fimExistente = inicioExistente + duracaoExistente;

      if (inicioNovo < fimExistente && inicioExistente < fimNovo) {
        throw new ConflitoErro(
          `Conflito de horário: "${existente.titulo}" já ocupa das ${existente.horario} às ${formatarMinutosEmHorario(fimExistente)} nesta data.`,
        );
      }
    }
  }

  private calcularKpis(todas: Tarefa[]): KpisGestao {
    let total = 0;
    let pendentes = 0;
    let compostas = 0;
    let concluidas = 0;

    for (const t of todas) {
      total += 1;
      if (t.concluida) {
        concluidas += 1;
      } else {
        pendentes += 1;
      }
      if (t.subtarefas.length > 0) {
        compostas += 1;
      }
    }

    return {
      total_ativas: total,
      pendentes,
      compostas,
      concluidas,
    };
  }

  private combinaBusca(tarefa: Tarefa, termo: string): boolean {
    if (tarefa.titulo.toLowerCase().includes(termo)) {
      return true;
    }
    if (tarefa.descricao.toLowerCase().includes(termo)) {
      return true;
    }
    if (tarefa.data_agendada.includes(termo)) {
      return true;
    }
    return tarefa.subtarefas.some((sub) => sub.titulo.toLowerCase().includes(termo));
  }
}
