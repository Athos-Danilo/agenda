import { useCallback, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarPlus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  PanelLeft,
  PanelLeftClose,
  Plus,
  Search,
  SearchX,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";

import { apiAgenda, apiTarefas, ErroApi } from "../../biblioteca/api";
import {
  ehHojeIso,
  formatarCabecalhoMobile,
  formatarDataCurta,
  formatarMesAno,
  formatarTituloDia,
  gerarGradeMes,
  gerarTiraSemana,
  horarioParaMinutos,
  obterDataHojeIso,
  obterHorarioAtualMinutos,
  obterNomesDiasSemana,
  somarDiasIso,
} from "../../biblioteca/datas";
import { ChipContaUsuario, MolduraApp } from "../../componentes/layout/MolduraApp";
import { BarraProgresso } from "../../componentes/ui/BarraProgresso";
import { EstadoVazio } from "../../componentes/ui/EstadoVazio";
import { NumeroAnimado } from "../../componentes/ui/TextoAnimado";
import { usarInterface } from "../../estados/usarInterface";
import { usarSessao } from "../../estados/usarSessao";
import type { AgendaDia, Tarefa, TarefaEntrada } from "../../tipos/dominio";
import { CartaoTarefaAgenda } from "./CartaoTarefaAgenda";
import { GavetaCriacaoRapida } from "./GavetaCriacaoRapida";
import { PainelCalendario } from "./PainelCalendario";

export function TelaAgenda() {
  const queryClient = useQueryClient();
  const { preferencias } = usarSessao();
  const {
    dataSelecionada,
    definirDataSelecionada,
    calendarioOculto,
    alternarCalendario,
    subtarefasExpandidas,
    alternarSubtarefasExpandidas,
    buscaAgenda,
    definirBuscaAgenda,
    criacaoRapidaAberta,
    definirCriacaoRapidaAberta,
  } = usarInterface();

  const [anoBase, mesBase] = dataSelecionada.split("-").map(Number);
  const [mesCalendario, setMesCalendario] = useState({ ano: anoBase, mes: mesBase });
  const [gavetaMesMobileAberta, setGavetaMesMobileAberta] = useState(false);
  const [contaAberta, setContaAberta] = useState(false);

  const atualizarMesVisivel = useCallback((ano: number, mes: number) => {
    setMesCalendario((atual) =>
      atual.ano === ano && atual.mes === mes ? atual : { ano, mes }
    );
  }, []);

  const { data: agendaDia, isLoading } = useQuery({
    queryKey: ["agenda-dia", dataSelecionada, buscaAgenda],
    queryFn: () => apiAgenda.obterDia(dataSelecionada, buscaAgenda),
  });

  const { data: marcadoresMes = {} } = useQuery({
    queryKey: ["agenda-calendario", mesCalendario.ano, mesCalendario.mes],
    queryFn: () => apiAgenda.obterCalendario(mesCalendario.ano, mesCalendario.mes),
  });

  function invalidarAgendaETarefas() {
    void queryClient.invalidateQueries({ queryKey: ["agenda-dia"] });
    void queryClient.invalidateQueries({ queryKey: ["agenda-calendario"] });
    void queryClient.invalidateQueries({ queryKey: ["monitor-agenda-hoje"] });
    void queryClient.invalidateQueries({ queryKey: ["tarefas-gestao"] });
    void queryClient.invalidateQueries({ queryKey: ["perfil"] });
  }

  const mutAlternarTarefa = useMutation({
    mutationFn: (tarefaId: string) => apiTarefas.alternarConclusao(tarefaId),
    onMutate: async (tarefaId) => {
      const chave = ["agenda-dia", dataSelecionada, buscaAgenda];
      await queryClient.cancelQueries({ queryKey: chave });
      const anterior = queryClient.getQueryData<AgendaDia>(chave);

      if (anterior) {
        const atualizadas = anterior.tarefas.map((t) => {
          if (t.id !== tarefaId) return t;
          const novoStatus = !t.concluida;
          return {
            ...t,
            concluida: novoStatus,
            percentual_progresso: novoStatus ? 100 : t.subtarefas.length > 0 ? 0 : t.percentual_progresso,
            subtarefas: t.subtarefas.map((s) => ({ ...s, concluida: novoStatus })),
          };
        });
        queryClient.setQueryData<AgendaDia>(chave, { ...anterior, tarefas: atualizadas });
      }
      return { anterior, chave };
    },
    onError: (erro, _id, ctx) => {
      if (ctx?.anterior) queryClient.setQueryData(ctx.chave, ctx.anterior);
      toast.error(erro instanceof ErroApi ? erro.message : "Erro ao atualizar tarefa.");
    },
    onSettled: () => invalidarAgendaETarefas(),
  });

  const mutAlternarSubtarefa = useMutation({
    mutationFn: (args: {
      tarefaId: string;
      subtarefaId: string;
      concluida: boolean;
    }) =>
      apiTarefas.atualizarSubtarefa(args.tarefaId, args.subtarefaId, {
        concluida: args.concluida,
      }),
    onSuccess: () => {
      invalidarAgendaETarefas();
    },
    onError: (erro) => {
      toast.error(erro instanceof ErroApi ? erro.message : "Erro ao atualizar etapa.");
    },
  });

  const mutCriarRapida = useMutation({
    mutationFn: (dados: TarefaEntrada) => apiTarefas.criar(dados),
    onSuccess: () => {
      definirCriacaoRapidaAberta(false);
      invalidarAgendaETarefas();
      toast.success("Tarefa adicionada à agenda");
    },
    onError: (erro) => {
      toast.error(erro instanceof ErroApi ? erro.message : "Não foi possível salvar a tarefa.");
    },
  });

  async function excluirComDesfazer(tarefa: Tarefa) {
    try {
      await apiTarefas.excluir(tarefa.id);
      invalidarAgendaETarefas();

      toast("Tarefa removida da agenda", {
        description: tarefa.titulo,
        duration: 5000,
        action: {
          label: "Desfazer",
          onClick: () => {
            void apiTarefas
              .criar({
                titulo: tarefa.titulo,
                descricao: tarefa.descricao,
                data_agendada: tarefa.data_agendada,
                dia_todo: tarefa.dia_todo,
                horario: tarefa.horario,
                duracao: tarefa.duracao,
                concluida: tarefa.concluida,
                subtarefas: tarefa.subtarefas.map((s) => ({
                  titulo: s.titulo,
                  concluida: s.concluida,
                })),
              })
              .then(() => {
                invalidarAgendaETarefas();
                toast.success("Tarefa restaurada");
              })
              .catch((erro) => {
                toast.error(
                  erro instanceof ErroApi ? erro.message : "Não foi possível restaurar a tarefa."
                );
              });
          },
        },
      });
    } catch (erro) {
      toast.error(erro instanceof ErroApi ? erro.message : "Erro ao excluir tarefa.");
    }
  }

  const tarefas = agendaDia?.tarefas ?? [];
  const resumo = agendaDia?.resumo ?? {
    total_ativas: 0,
    concluidas_ativas: 0,
    percentual_progresso: 0,
    compostas_pendentes: 0,
  };

  const tarefasDiaTodo = tarefas.filter((t) => t.dia_todo);
  const tarefasComHorario = tarefas.filter((t) => !t.dia_todo);

  const possuiSubtarefas = tarefas.some((t) => t.subtarefas.length > 0);
  const hoje = ehHojeIso(dataSelecionada);
  const tiraSemana = gerarTiraSemana(dataSelecionada, preferencias.inicio_semana);
  const gradeMobile = gerarGradeMes(
    mesCalendario.ano,
    mesCalendario.mes,
    preferencias.inicio_semana
  );
  const nomesSemana = obterNomesDiasSemana(preferencias.inicio_semana);

  // Calcula indice para exibir o indicador sutil "Agora" apenas entre tarefas com horario definido
  const minutosAgora = obterHorarioAtualMinutos();
  const indiceLinhaAgora = hoje
    ? tarefasComHorario.findIndex((t) => horarioParaMinutos(t.horario) >= minutosAgora)
    : -1;

  const horaAtualTexto = `${String(new Date().getHours()).padStart(2, "0")}:${String(
    new Date().getMinutes()
  ).padStart(2, "0")}`;

  const faixaMobile = (
    <section className="md:hidden px-3 pt-2.5 pb-3" aria-label="Navegação rápida por dias">
      <div className="grid grid-cols-7 gap-1 rounded-[18px] border border-[var(--g-84)] bg-[var(--w-100)] p-2 shadow-[var(--shadow-xs)]">
        {tiraSemana.map((dia) => {
          const selecionada = dia.dataIso === dataSelecionada;
          return (
            <button
              key={dia.dataIso}
              type="button"
              onClick={() => definirDataSelecionada(dia.dataIso)}
              className={`flex flex-col items-center gap-0.5 rounded-[12px] py-1.5 text-[0.68rem] ${
                selecionada
                  ? "bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent-tint)]"
                  : "text-[var(--text-muted)]"
              }`}
            >
              <span>{dia.sigla}</span>
              <strong
                className={`text-[0.84rem] ${
                  selecionada ? "text-[var(--accent)]" : "text-[var(--text-strong)]"
                }`}
              >
                {dia.diaNumero}
              </strong>
            </button>
          );
        })}
      </div>

      {gavetaMesMobileAberta ? (
        <div className="mt-2.5 rounded-[20px] border border-[var(--g-80)] bg-[var(--w-100)] p-3.5 shadow-[var(--shadow-sm)]">
          <div className="mb-2.5 flex items-center justify-between text-[0.9rem] text-[var(--text-strong)]">
            <span className="font-outfit fw-600">
              {formatarMesAno(mesCalendario.ano, mesCalendario.mes)}
            </span>
            <div className="flex gap-1">
              <button
                type="button"
                aria-label="Mês anterior"
                onClick={() =>
                  setMesCalendario((m) =>
                    m.mes === 1 ? { ano: m.ano - 1, mes: 12 } : { ano: m.ano, mes: m.mes - 1 }
                  )
                }
                className="grid h-7 w-7 place-items-center rounded-full hover:bg-[var(--w-91)]"
              >
                <ChevronLeft size={15} />
              </button>
              <button
                type="button"
                aria-label="Próximo mês"
                onClick={() =>
                  setMesCalendario((m) =>
                    m.mes === 12 ? { ano: m.ano + 1, mes: 1 } : { ano: m.ano, mes: m.mes + 1 }
                  )
                }
                className="grid h-7 w-7 place-items-center rounded-full hover:bg-[var(--w-91)]"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>

          <div className="font-outfit fw-500 mb-1.5 grid grid-cols-7 text-center text-[0.72rem] text-[var(--text-subtle)]">
            {nomesSemana.map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {gradeMobile.map((celula) =>
              celula.dataIso && celula.diaNumero ? (
                <button
                  key={celula.chave}
                  type="button"
                  onClick={() => {
                    definirDataSelecionada(celula.dataIso!);
                    setGavetaMesMobileAberta(false);
                  }}
                  className={`cal-day-btn ${
                    celula.dataIso === dataSelecionada ? "is-selected" : ""
                  } ${marcadoresMes[celula.dataIso]?.total_tarefas ? "has-tasks" : ""}`}
                >
                  {celula.diaNumero}
                </button>
              ) : (
                <span key={celula.chave} className="cal-day-btn pointer-events-none" />
              )
            )}
          </div>
        </div>
      ) : null}
    </section>
  );

  return (
    <MolduraApp
      tresColunas
      colunaCentralOculta={calendarioOculto}
      aoClicarMaisMobile={() => definirCriacaoRapidaAberta(true)}
      gavetaContaAberta={contaAberta}
      aoDefinirGavetaConta={setContaAberta}
      faixaSuperiorMobile={faixaMobile}
      cabecalhoEsquerdaMobile={
        <button
          type="button"
          onClick={() => setGavetaMesMobileAberta((v) => !v)}
          className="inline-flex items-center gap-1 rounded-full border border-[var(--g-80)] bg-[var(--w-91)] px-2.5 py-1 text-[0.78rem] font-semibold text-[var(--text-strong)]"
        >
          <span>{formatarCabecalhoMobile(dataSelecionada)}</span>
          <ChevronDown size={13} className="text-[var(--accent)]" />
        </button>
      }
      cabecalhoDireitaMobile={
        possuiSubtarefas ? (
          <button
            type="button"
            onClick={alternarSubtarefasExpandidas}
            className="rounded-full border border-[var(--accent-tint)] bg-[var(--accent-soft)] px-2.5 py-1 text-[0.72rem] font-semibold text-[var(--accent)]"
          >
            {subtarefasExpandidas ? "Recolher" : "Expandir"}
          </button>
        ) : undefined
      }
    >
      {!calendarioOculto ? (
        <PainelCalendario
          marcadoresMes={marcadoresMes}
          aoMudarMesVisivel={atualizarMesVisivel}
        />
      ) : null}

      <main className="painel-flutuante px-4 py-4 md:px-[22px] md:py-[20px]" aria-label="Linha do tempo do dia">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--w-91)] pb-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={alternarCalendario}
              aria-expanded={!calendarioOculto}
              title="Ocultar ou mostrar calendário e panorama do mês"
              className={`hidden md:inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-[0.74rem] font-medium transition-all ${
                calendarioOculto
                  ? "border-[var(--accent-tint)] bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "border-[var(--g-80)] bg-[var(--w-94)] text-[var(--text-strong)] hover:border-[var(--accent-tint)] hover:text-[var(--accent)]"
              }`}
            >
              {calendarioOculto ? <PanelLeft size={14} /> : <PanelLeftClose size={14} />}
              <span>
                {calendarioOculto
                  ? "Mostrar calendário e panorama"
                  : "Ocultar calendário e panorama"}
              </span>
            </button>

            <h1 className="font-outfit fw-600 m-0 text-[1.12rem] text-[var(--text-strong)]">
              <NumeroAnimado valor={tarefas.length} />{" "}
              {tarefas.length === 1 ? "Tarefa" : "Tarefas"}
            </h1>

            {calendarioOculto ? (
              <div className="hidden md:inline-flex flex-wrap items-center gap-2">
                <div className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--g-84)] bg-[var(--w-94)] px-1.5">
                  <button
                    type="button"
                    aria-label="Dia anterior"
                    onClick={() => definirDataSelecionada(somarDiasIso(dataSelecionada, -1))}
                    className="grid h-6 w-6 place-items-center rounded-full hover:bg-[var(--w-100)] hover:text-[var(--accent)]"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <span className="font-outfit fw-600 px-1 text-[0.78rem] text-[var(--text-strong)]">
                    {hoje ? `Hoje, ${formatarDataCurta(dataSelecionada)}` : formatarDataCurta(dataSelecionada)}
                  </span>
                  <button
                    type="button"
                    aria-label="Próximo dia"
                    onClick={() => definirDataSelecionada(somarDiasIso(dataSelecionada, 1))}
                    className="grid h-6 w-6 place-items-center rounded-full hover:bg-[var(--w-100)] hover:text-[var(--accent)]"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            ) : null}

            {!hoje ? (
              <button
                type="button"
                onClick={() => definirDataSelecionada(obterDataHojeIso())}
                className="rounded-full border border-[var(--g-80)] bg-[var(--w-91)] px-2.5 py-1 text-[0.74rem] font-medium text-[var(--text-strong)] hover:border-[var(--accent-tint)] hover:text-[var(--accent)]"
              >
                Ir para Hoje
              </button>
            ) : null}
          </div>

          <div className="flex w-full items-center gap-2 md:w-auto">
            <div className="flex h-9 w-full items-center gap-2 rounded-full border border-[var(--g-84)] bg-[var(--w-94)] px-3 text-[var(--text-subtle)] focus-within:border-[var(--accent)] focus-within:bg-[var(--w-100)] focus-within:ring-3 focus-within:ring-[var(--accent-soft)] md:w-[148px] 2xl:w-[190px]">
              <Search size={14} className="shrink-0" />
              <input
                type="search"
                value={buscaAgenda}
                onChange={(e) => definirBuscaAgenda(e.target.value)}
                placeholder="Buscar..."
                aria-label="Buscar tarefas no dia"
                className="w-full border-0 bg-transparent text-[0.82rem] text-[var(--text-strong)] outline-none placeholder:text-[var(--text-subtle)]"
              />
            </div>

            <ChipContaUsuario aoClicar={() => setContaAberta(true)} />
          </div>
        </header>

        {/* Faixa de progresso e acoes rapidas quando ha tarefas no dia */}
        {tarefas.length > 0 ? (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--w-91)] py-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-outfit text-[0.81rem] text-[var(--text-muted)]">
                Progresso do dia:{" "}
                <strong className="font-semibold text-[var(--text-strong)]">
                  <NumeroAnimado valor={resumo.concluidas_ativas} /> de{" "}
                  <NumeroAnimado valor={resumo.total_ativas} />
                </strong>{" "}
                {resumo.total_ativas === 1 ? "concluída" : "concluídas"} (
                <NumeroAnimado valor={resumo.percentual_progresso} sufixo="%" />)
              </span>

              <BarraProgresso
                percentual={resumo.percentual_progresso}
                className="w-[104px] xl:w-[140px] shrink-0"
                altura={6}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.975 }}
                onClick={() => definirCriacaoRapidaAberta(true)}
                className="pill-btn pill-btn-primary pill-btn-sm"
              >
                Nova Tarefa
              </motion.button>

              {possuiSubtarefas ? (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.975 }}
                  onClick={alternarSubtarefasExpandidas}
                  className="pill-btn pill-btn-soft-blue pill-btn-sm"
                >
                  {subtarefasExpandidas ? "Recolher Subtarefas" : "Expandir Subtarefas"}
                </motion.button>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Linha do tempo */}
        <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto pr-4 md:-mr-2.5 md:pr-4">
          {isLoading ? (
            <div className="flex flex-col gap-3 py-2">
              <div className="skeleton-bloco h-20 w-full" />
              <div className="skeleton-bloco h-28 w-full" />
              <div className="skeleton-bloco h-20 w-full" />
            </div>
          ) : tarefas.length === 0 ? (
            buscaAgenda.trim().length > 0 ? (
              <EstadoVazio
                icone={<SearchX size={24} strokeWidth={1.9} />}
                etiqueta="Busca na agenda"
                titulo="Nenhum resultado encontrado"
                descricao={`Não encontramos tarefas com "${buscaAgenda.trim()}" em ${formatarDataCurta(
                  dataSelecionada
                )}.`}
                acoes={
                  <>
                    <button
                      type="button"
                      onClick={() => definirBuscaAgenda("")}
                      className="pill-btn pill-btn-soft"
                    >
                      Limpar busca
                    </button>
                    <button
                      type="button"
                      onClick={() => definirCriacaoRapidaAberta(true)}
                      className="pill-btn pill-btn-primary inline-flex items-center gap-1.5"
                    >
                      <Plus size={16} />
                      <span>Nova Tarefa</span>
                    </button>
                  </>
                }
              />
            ) : (
              <EstadoVazio
                icone={<CalendarPlus size={24} strokeWidth={1.9} />}
                etiqueta={formatarTituloDia(dataSelecionada)}
                titulo={
                  hoje
                    ? "Seu dia ainda está livre"
                    : `Nada agendado para ${formatarDataCurta(dataSelecionada)}`
                }
                descricao={
                  hoje
                    ? "Crie sua primeira tarefa para organizar seus horários e acompanhar etapas ao longo do dia."
                    : "Não há compromissos marcados nesta data. Adicione uma tarefa para começar a planejar este dia."
                }
                acoes={
                  <>
                    <button
                      type="button"
                      onClick={() => definirCriacaoRapidaAberta(true)}
                      className="pill-btn pill-btn-primary inline-flex items-center gap-1.5"
                    >
                      <Plus size={16} />
                      <span>Nova Tarefa</span>
                    </button>
                    {!hoje ? (
                      <button
                        type="button"
                        onClick={() => definirDataSelecionada(obterDataHojeIso())}
                        className="pill-btn pill-btn-soft"
                      >
                        Ir para Hoje
                      </button>
                    ) : null}
                  </>
                }
              />
            )
          ) : (
            <AnimatePresence mode="popLayout">
              {tarefasDiaTodo.length > 0 ? (
                <div
                  key="bloco-dia-todo"
                  data-testid="bloco-dia-todo"
                  className={`flex flex-col ${
                    tarefasComHorario.length > 0
                      ? "border-b border-dashed border-[var(--g-80)] pb-1.5"
                      : ""
                  }`}
                >
                  {tarefasDiaTodo.map((tarefa) => (
                    <CartaoTarefaAgenda
                      key={tarefa.id}
                      tarefa={tarefa}
                      expandirSubtarefas={subtarefasExpandidas}
                      aoAlternarTarefa={(id) => mutAlternarTarefa.mutate(id)}
                      aoAlternarSubtarefa={(tarefaId, subtarefaId, concluida) =>
                        mutAlternarSubtarefa.mutate({
                          tarefaId,
                          subtarefaId,
                          concluida,
                        })
                      }
                      aoExcluirTarefa={(t) => void excluirComDesfazer(t)}
                    />
                  ))}
                </div>
              ) : null}

              {tarefasComHorario.map((tarefa, indice) => (
                <div key={tarefa.id}>
                  {hoje && indice === indiceLinhaAgora ? (
                    <div
                      className="my-1 flex items-center gap-2 text-[0.7rem] font-semibold text-[var(--accent)]"
                      aria-hidden="true"
                    >
                      <span className="w-[54px] text-right">{horaAtualTexto}</span>
                      <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
                      <span className="h-[1.5px] flex-1 bg-[var(--accent-tint)]" />
                      <span className="font-outfit uppercase tracking-wider">Agora</span>
                    </div>
                  ) : null}

                  <CartaoTarefaAgenda
                    tarefa={tarefa}
                    expandirSubtarefas={subtarefasExpandidas}
                    aoAlternarTarefa={(id) => mutAlternarTarefa.mutate(id)}
                    aoAlternarSubtarefa={(tarefaId, subtarefaId, concluida) =>
                      mutAlternarSubtarefa.mutate({
                        tarefaId,
                        subtarefaId,
                        concluida,
                      })
                    }
                    aoExcluirTarefa={(t) => void excluirComDesfazer(t)}
                  />
                </div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </main>

      <GavetaCriacaoRapida
        aberto={criacaoRapidaAberta}
        dataSelecionada={dataSelecionada}
        salvando={mutCriarRapida.isPending}
        aoFechar={() => definirCriacaoRapidaAberta(false)}
        aoSalvar={async (dados) => {
          await mutCriarRapida.mutateAsync(dados);
        }}
      />
    </MolduraApp>
  );
}
