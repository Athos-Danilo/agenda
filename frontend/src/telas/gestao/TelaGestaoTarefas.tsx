import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, CheckCircle2, ClipboardList, Plus, Search, SearchX } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { toast } from "sonner";

import { CURVA_APPLE } from "../../biblioteca/animacoes";
import { apiTarefas, ErroApi } from "../../biblioteca/api";
import { formatarDataCurta } from "../../biblioteca/datas";
import { ChipContaUsuario, MolduraApp } from "../../componentes/layout/MolduraApp";
import { BarraProgresso } from "../../componentes/ui/BarraProgresso";
import { EstadoVazio } from "../../componentes/ui/EstadoVazio";
import { SeletorPersonalizado } from "../../componentes/ui/SeletorPersonalizado";
import { NumeroAnimado } from "../../componentes/ui/TextoAnimado";
import { usarInterface } from "../../estados/usarInterface";
import type { Tarefa } from "../../tipos/dominio";

export function TelaGestaoTarefas() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [params, setParams] = useSearchParams();
  const { definirDataSelecionada } = usarInterface();

  const ordenacaoParam = params.get("sort") === "title" ? "title" : "date";

  const [kpiAtivo, setKpiAtivo] = useState<"all" | "pending" | "composite" | "done">("all");
  const [statusFiltro, setStatusFiltro] = useState<"all" | "pending" | "done">("pending");
  const [somenteCompostas, setSomenteCompostas] = useState(false);
  const [busca, setBusca] = useState("");
  const [contaAberta, setContaAberta] = useState(false);

  const { data: resposta, isLoading } = useQuery({
    queryKey: [
      "tarefas-gestao",
      kpiAtivo,
      statusFiltro,
      somenteCompostas,
      busca,
      ordenacaoParam,
    ],
    queryFn: () =>
      apiTarefas.listarGestao({
        kpi: kpiAtivo,
        status: statusFiltro,
        somente_compostas: somenteCompostas,
        busca,
        ordenacao: ordenacaoParam,
      }),
  });

  function invalidarTudo() {
    void queryClient.invalidateQueries({ queryKey: ["tarefas-gestao"] });
    void queryClient.invalidateQueries({ queryKey: ["agenda-dia"] });
    void queryClient.invalidateQueries({ queryKey: ["agenda-calendario"] });
    void queryClient.invalidateQueries({ queryKey: ["monitor-agenda-hoje"] });
    void queryClient.invalidateQueries({ queryKey: ["perfil"] });
  }

  function selecionarKpi(novoKpi: "all" | "pending" | "composite" | "done") {
    setKpiAtivo(novoKpi);
    if (novoKpi === "pending") {
      setStatusFiltro("pending");
    } else if (novoKpi === "done") {
      setStatusFiltro("done");
    } else {
      setStatusFiltro("all");
    }
  }

  function alterarStatusFiltro(novoStatus: "all" | "pending" | "done") {
    setStatusFiltro(novoStatus);
    if (novoStatus === "all" && (kpiAtivo === "pending" || kpiAtivo === "done")) {
      setKpiAtivo("all");
    } else if (novoStatus === "pending" && kpiAtivo === "done") {
      setKpiAtivo("all");
    } else if (novoStatus === "done" && kpiAtivo === "pending") {
      setKpiAtivo("all");
    }
  }

  const mutAlternar = useMutation({
    mutationFn: (id: string) => apiTarefas.alternarConclusao(id),
    onSuccess: () => invalidarTudo(),
    onError: (erro) => {
      toast.error(erro instanceof ErroApi ? erro.message : "Erro ao alternar tarefa.");
    },
  });

  async function excluirTarefaComDesfazer(tarefa: Tarefa) {
    try {
      await apiTarefas.excluir(tarefa.id);
      invalidarTudo();

      toast("Tarefa excluída", {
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
                invalidarTudo();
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

  function atualizarOrdenacao(nova: "date" | "title") {
    const proximo = new URLSearchParams(params);
    proximo.set("sort", nova);
    setParams(proximo);
  }

  function irParaNaAgenda(dataIso: string) {
    definirDataSelecionada(dataIso);
    navigate("/agenda");
  }

  const kpis = resposta?.kpis ?? {
    total_ativas: 0,
    pendentes: 0,
    compostas: 0,
    concluidas: 0,
  };
  const itens = resposta?.itens ?? [];

  return (
    <MolduraApp
      etiquetaMobile="Gestão"
      gavetaContaAberta={contaAberta}
      aoDefinirGavetaConta={setContaAberta}
      cabecalhoDireitaMobile={
        <Link
          to="/tarefas/nova"
          className="rounded-full bg-[var(--accent)] px-3 py-1 text-[0.74rem] font-semibold text-[var(--accent-contrast)] shadow-[var(--shadow-xs)]"
        >
          + Nova
        </Link>
      }
    >
      <main className="painel-flutuante" aria-label="Gestão geral de tarefas">
        <header className="flex flex-wrap items-center justify-between gap-3.5 border-b border-[var(--g-88)] px-4 pt-4 pb-3.5 md:px-6 md:pt-4.5">
          <div>
            <span className="font-bogle mb-0.5 block text-[0.68rem] tracking-[0.12em] text-[var(--accent)]">
              VISÃO GERAL E FILTROS
            </span>
            <h1 className="font-outfit fw-600 m-0 text-[1.35rem] leading-[1.2] tracking-[-0.02em] text-[var(--text-strong)]">
              Gestão de Tarefas
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link to="/tarefas/nova" className="pill-btn pill-btn-primary hidden sm:inline-flex">
              + Nova Tarefa
            </Link>

            <ChipContaUsuario aoClicar={() => setContaAberta(true)} />
          </div>
        </header>

        {/* Cartoes KPI clicaveis */}
        <section className="grid grid-cols-2 gap-2.5 px-4 pt-3.5 md:grid-cols-4 md:px-6" aria-label="Resumo rápido das tarefas">
          {[
            { id: "all", rotulo: "Total de tarefas", valor: kpis.total_ativas },
            { id: "pending", rotulo: "Pendentes", valor: kpis.pendentes },
            { id: "composite", rotulo: "Compostas", valor: kpis.compostas },
            { id: "done", rotulo: "Concluídas", valor: kpis.concluidas },
          ].map((k) => {
            const ativo = kpiAtivo === k.id;
            return (
              <motion.button
                key={k.id}
                type="button"
                whileTap={{ scale: 0.975 }}
                onClick={() => selecionarKpi(k.id as "all" | "pending" | "composite" | "done")}
                className={`flex items-baseline justify-between gap-2 rounded-[14px] border px-3.5 py-3 text-left transition-colors ${
                  ativo
                    ? "border-[var(--accent-tint)] bg-[var(--accent-soft)]"
                    : "border-[var(--g-84)] bg-[var(--w-96)] hover:border-[var(--g-70)] hover:bg-[var(--w-98)]"
                }`}
              >
                <span
                  className={`font-outfit fw-500 text-[0.8rem] ${
                    ativo ? "text-[var(--accent-deep)]" : "text-[var(--text-muted)]"
                  }`}
                >
                  {k.rotulo}
                </span>
                <strong
                  className={`font-bogle text-[1.35rem] leading-none ${
                    ativo ? "text-[var(--accent)]" : "text-[var(--text-strong)]"
                  }`}
                >
                  <NumeroAnimado valor={k.valor} />
                </strong>
              </motion.button>
            );
          })}
        </section>

        {/* Toolbar de busca e filtros */}
        <section
          className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--g-88)] px-4 py-3 md:px-6"
          aria-label="Filtros da listagem"
        >
          <div className="flex h-9 min-w-[200px] flex-1 max-w-[340px] items-center gap-2 rounded-full border border-[var(--g-84)] bg-[var(--w-94)] px-3 text-[var(--text-subtle)] focus-within:border-[var(--accent)] focus-within:bg-[var(--w-100)]">
            <Search size={14} className="shrink-0" />
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por título, descrição ou subtarefa..."
              aria-label="Buscar tarefas"
              className="w-full border-0 bg-transparent text-[0.82rem] text-[var(--text-strong)] outline-none placeholder:text-[var(--text-subtle)]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SeletorPersonalizado
              variante="pilula"
              rotuloAria="Filtrar por status"
              valor={statusFiltro}
              aoAlterar={(v) => alterarStatusFiltro(v as "all" | "pending" | "done")}
              opcoes={[
                { valor: "all", rotulo: "Status: Todos" },
                { valor: "pending", rotulo: "Status: Pendentes" },
                { valor: "done", rotulo: "Status: Concluídas" },
              ]}
            />

            <SeletorPersonalizado
              variante="pilula"
              rotuloAria="Ordenar por"
              valor={ordenacaoParam}
              aoAlterar={(v) => atualizarOrdenacao(v as "date" | "title")}
              opcoes={[
                { valor: "date", rotulo: "Ordenar: Data e hora" },
                { valor: "title", rotulo: "Ordenar: Título (A-Z)" },
              ]}
            />

            <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--g-84)] bg-[var(--w-96)] px-3 text-[0.78rem] text-[var(--text-muted)] select-none">
              <input
                type="checkbox"
                checked={somenteCompostas}
                onChange={(e) => setSomenteCompostas(e.target.checked)}
                className="accent-[var(--accent)]"
              />
              <span className="font-outfit fw-500">Compostas</span>
            </label>
          </div>
        </section>

        {/* Resultados */}
        <div className="flex flex-1 flex-col overflow-y-auto px-4 pt-4 pb-7 md:px-6">
          {isLoading || itens.length > 0 ? (
            <div className="mb-3 flex items-center justify-between text-[0.8rem] text-[var(--text-subtle)]">
              <span>
                Exibindo <strong className="text-[var(--text-strong)]">{itens.length}</strong>{" "}
                {itens.length === 1 ? "tarefa" : "tarefas"}
              </span>
            </div>
          ) : null}

          {isLoading ? (
            <div className="flex flex-col gap-2.5">
              <div className="skeleton-bloco h-20 w-full" />
              <div className="skeleton-bloco h-20 w-full" />
              <div className="skeleton-bloco h-20 w-full" />
            </div>
          ) : itens.length === 0 ? (
            kpis.total_ativas === 0 && !busca.trim() ? (
              <EstadoVazio
                icone={<ClipboardList size={24} strokeWidth={1.9} />}
                etiqueta="Comece por aqui"
                titulo="Nenhuma tarefa cadastrada ainda"
                descricao="Crie sua primeira tarefa para organizar prazos, acompanhar etapas e manter sua rotina em dia."
                acoes={
                  <Link
                    to="/tarefas/nova"
                    className="pill-btn pill-btn-primary inline-flex items-center gap-1.5"
                  >
                    <Plus size={16} />
                    <span>Criar primeira tarefa</span>
                  </Link>
                }
              />
            ) : statusFiltro === "pending" && kpis.pendentes === 0 && !busca.trim() && !somenteCompostas ? (
              <EstadoVazio
                icone={<CheckCircle2 size={24} strokeWidth={1.9} />}
                etiqueta="Tudo em dia"
                titulo="Nenhuma tarefa pendente"
                descricao="Todas as suas tarefas cadastradas já foram concluídas. Você pode revisar o histórico ou criar uma nova."
                acoes={
                  <>
                    <button
                      type="button"
                      onClick={() => selecionarKpi("all")}
                      className="pill-btn pill-btn-soft"
                    >
                      Ver todas
                    </button>
                    <Link
                      to="/tarefas/nova"
                      className="pill-btn pill-btn-primary inline-flex items-center gap-1.5"
                    >
                      <Plus size={16} />
                      <span>Nova Tarefa</span>
                    </Link>
                  </>
                }
              />
            ) : (
              <EstadoVazio
                icone={<SearchX size={24} strokeWidth={1.9} />}
                etiqueta="Sem resultados"
                titulo="Nenhuma tarefa encontrada"
                descricao={
                  statusFiltro === "done" && kpis.concluidas === 0 && !busca.trim() && !somenteCompostas
                    ? "Você ainda não concluiu nenhuma tarefa. Assim que finalizar alguma pendência, ela aparecerá aqui."
                    : "Nenhuma tarefa corresponde à busca ou aos filtros aplicados no momento."
                }
                acoes={
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setKpiAtivo("all");
                        setStatusFiltro("all");
                        setSomenteCompostas(false);
                        setBusca("");
                      }}
                      className="pill-btn pill-btn-soft"
                    >
                      Limpar filtros
                    </button>
                    <Link
                      to="/tarefas/nova"
                      className="pill-btn pill-btn-primary inline-flex items-center gap-1.5"
                    >
                      <Plus size={16} />
                      <span>Nova Tarefa</span>
                    </Link>
                  </>
                }
              />
            )
          ) : (
            <div className="flex flex-col gap-2.5">
              <AnimatePresence mode="popLayout">
                {itens.map((tarefa) => {
                  const composta = tarefa.subtarefas.length > 0;
                  const feitas = tarefa.subtarefas.filter((s) => s.concluida).length;

                  return (
                    <motion.article
                      key={tarefa.id}
                      layout="position"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.24, ease: CURVA_APPLE }}
                      className={`manage-card ${composta ? "is-composite" : ""} ${
                        tarefa.concluida ? "is-done" : ""
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => mutAlternar.mutate(tarefa.id)}
                        aria-label={tarefa.concluida ? "Reabrir tarefa" : "Concluir tarefa"}
                        className={`mt-0.5 grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full border-[1.6px] transition-all ${
                          tarefa.concluida
                            ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]"
                            : "border-[var(--g-70)] bg-[var(--w-100)] text-transparent hover:border-[var(--accent)]"
                        }`}
                      >
                        <Check size={12} strokeWidth={2.5} />
                      </button>

                      <div className="min-w-0">
                        <div className="mb-1 flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[var(--w-91)] px-2 py-0.5 text-[0.73rem] font-semibold text-[var(--text-muted)]">
                            {formatarDataCurta(tarefa.data_agendada)}
                          </span>
                          <span className="text-[0.73rem] text-[var(--text-subtle)]">
                            {tarefa.dia_todo ? "O dia todo" : `${tarefa.horario} | ${tarefa.duracao}`}
                          </span>
                          {composta ? (
                            <span className="rounded-full border border-[var(--accent-tint)] bg-[var(--accent-soft)] px-2 py-0.5 text-[0.7rem] font-semibold text-[var(--accent)]">
                              Composta ({tarefa.subtarefas.length} etapas)
                            </span>
                          ) : null}
                        </div>

                        <h3
                          className={`m-0 text-[0.96rem] font-semibold text-[var(--text-strong)] ${
                            tarefa.concluida ? "line-through" : ""
                          }`}
                        >
                          {tarefa.titulo}
                        </h3>

                        {tarefa.descricao ? (
                          <p className="font-agrave m-0 mt-0.5 text-[0.85rem] text-[var(--text-muted)]">
                            {tarefa.descricao}
                          </p>
                        ) : null}

                        {composta ? (
                          <div className="mt-2.5 flex max-w-[340px] items-center gap-2.5">
                            <BarraProgresso
                              percentual={tarefa.percentual_progresso}
                              className="flex-1"
                              altura={5}
                            />
                            <span className="text-[0.72rem] font-semibold whitespace-nowrap text-[var(--accent-deep)]">
                              {feitas}/{tarefa.subtarefas.length} ({tarefa.percentual_progresso}%)
                            </span>
                          </div>
                        ) : null}
                      </div>

                      <div className="col-span-2 flex flex-wrap items-center justify-end gap-1.5 sm:col-span-1">
                        <button
                          type="button"
                          onClick={() => irParaNaAgenda(tarefa.data_agendada)}
                          className="h-[30px] rounded-full border border-[var(--g-80)] bg-[var(--w-100)] px-3 text-[0.75rem] font-semibold text-[var(--text-muted)] hover:border-[var(--g-62)] hover:text-[var(--text-strong)]"
                        >
                          Agenda
                        </button>
                        <Link
                          to={`/tarefas/${tarefa.id}/editar`}
                          className="inline-flex h-[30px] items-center rounded-full border border-[var(--g-80)] bg-[var(--w-100)] px-3 text-[0.75rem] font-semibold text-[var(--text-muted)] hover:border-[var(--g-62)] hover:text-[var(--text-strong)]"
                        >
                          Editar
                        </Link>
                        <button
                          type="button"
                          onClick={() => void excluirTarefaComDesfazer(tarefa)}
                          className="h-[30px] rounded-full border border-[var(--g-80)] bg-[var(--w-100)] px-3 text-[0.75rem] font-semibold text-[var(--text-muted)] hover:border-[var(--g-46)] hover:bg-[var(--w-91)] hover:text-[var(--g-26)]"
                        >
                          Excluir
                        </button>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </main>
    </MolduraApp>
  );
}
