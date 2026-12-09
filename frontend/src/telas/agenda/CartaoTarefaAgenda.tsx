import { Check, Pencil, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Link, useNavigate } from "react-router";

import { CURVA_APPLE } from "../../biblioteca/animacoes";
import { somarMinutosAoHorario } from "../../biblioteca/datas";
import { BarraProgresso } from "../../componentes/ui/BarraProgresso";
import { NumeroAnimado } from "../../componentes/ui/TextoAnimado";
import type { Tarefa } from "../../tipos/dominio";

interface CartaoTarefaAgendaProps {
  tarefa: Tarefa;
  expandirSubtarefas: boolean;
  aoAlternarTarefa: (tarefaId: string) => void;
  aoAlternarSubtarefa: (tarefaId: string, subtarefaId: string, proximoConcluida: boolean) => void;
  aoExcluirTarefa: (tarefa: Tarefa) => void;
}

export function CartaoTarefaAgenda({
  tarefa,
  expandirSubtarefas,
  aoAlternarTarefa,
  aoAlternarSubtarefa,
  aoExcluirTarefa,
}: CartaoTarefaAgendaProps) {
  const navigate = useNavigate();
  const temSubtarefas = tarefa.subtarefas.length > 0;
  const totalEtapas = tarefa.subtarefas.length;
  const etapasConcluidas = tarefa.subtarefas.filter((s) => s.concluida).length;
  const minutosDuracao = tarefa.dia_todo ? 30 : Math.max(30, tarefa.duracao_minutos || 60);
  const alturaMinimaCard =
    !tarefa.dia_todo && minutosDuracao > 30
      ? Math.min(220, Math.round(54 + (minutosDuracao - 30) * 0.9))
      : undefined;
  const horarioTermino = tarefa.dia_todo ? "" : somarMinutosAoHorario(tarefa.horario, minutosDuracao);

  const classeVisual = [
    "task-card group",
    temSubtarefas ? "is-composite" : "",
    tarefa.concluida ? "is-done" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.28, ease: CURVA_APPLE }}
      className="timeline-slot"
    >
      <div className="pt-2.5 text-[0.76rem] font-medium text-[var(--text-subtle)]">
        {tarefa.dia_todo ? (
          <span className="font-semibold text-[var(--accent)]">Dia todo</span>
        ) : (
          tarefa.horario
        )}
      </div>

      <article
        onClick={(e) => {
          const alvo = e.target as HTMLElement | null;
          if (alvo?.closest("button, a")) {
            return;
          }
          if (window.getSelection()?.toString()) {
            return;
          }
          navigate(`/tarefas/${tarefa.id}/editar`);
        }}
        className={`${classeVisual} cursor-pointer`}
        style={alturaMinimaCard ? { minHeight: `${alturaMinimaCard}px` } : undefined}
      >
        <div className="mb-1 flex flex-col items-start justify-between gap-2 sm:flex-row">
          <div className="flex min-w-0 flex-1 items-start gap-2.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                aoAlternarTarefa(tarefa.id);
              }}
              aria-label={
                tarefa.concluida ? `Reabrir ${tarefa.titulo}` : `Concluir ${tarefa.titulo}`
              }
              className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-[1.7px] transition-all ${
                tarefa.concluida
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--w-100)]"
                  : "border-[var(--g-46)] bg-[var(--w-100)] text-transparent hover:border-[var(--accent)]"
              }`}
            >
              <Check size={12} strokeWidth={2.5} />
            </button>

            <div className="flex min-w-0 flex-col gap-0.5">
              <div className="flex flex-wrap items-baseline gap-2">
                {!tarefa.dia_todo ? (
                  <span className="text-[0.76rem] font-semibold text-[var(--text-muted)]">
                    {tarefa.horario}
                  </span>
                ) : null}
                <h3
                  className={`m-0 text-[0.94rem] font-semibold ${
                    tarefa.concluida
                      ? "text-[var(--text-muted)] line-through"
                      : "text-[var(--text-strong)]"
                  }`}
                >
                  {tarefa.titulo}
                </h3>
              </div>

              {tarefa.descricao ? (
                <p className="font-agrave m-0 text-[0.82rem] text-[var(--text-muted)]">
                  {tarefa.descricao}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-start">
            <div className="mr-1 flex items-center gap-1 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
              <Link
                to={`/tarefas/${tarefa.id}/editar`}
                onClick={(e) => e.stopPropagation()}
                aria-label={`Editar ${tarefa.titulo}`}
                className="grid h-7 w-7 place-items-center rounded-full border border-[var(--g-80)] bg-[var(--w-100)] text-[var(--text-muted)] hover:border-[var(--accent-tint)] hover:text-[var(--accent)]"
              >
                <Pencil size={12} />
              </Link>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  aoExcluirTarefa(tarefa);
                }}
                aria-label={`Excluir ${tarefa.titulo}`}
                className="grid h-7 w-7 place-items-center rounded-full border border-[var(--g-80)] bg-[var(--w-100)] text-[var(--text-muted)] hover:border-[var(--g-62)] hover:text-[var(--text-strong)]"
              >
                <Trash2 size={12} />
              </button>
            </div>

            {tarefa.dia_todo ? (
              <span className="rounded-full border border-[var(--accent-tint)] bg-[var(--accent-soft)] px-2.5 py-0.5 text-[0.71rem] font-semibold text-[var(--accent)]">
                O dia todo
              </span>
            ) : (
              <span className="text-[0.76rem] text-[var(--text-subtle)]">{tarefa.duracao}</span>
            )}
          </div>
        </div>

        {temSubtarefas ? (
          <>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2.5 border-t border-[rgba(184,184,196,0.45)] pt-2">
              <div className="flex items-center gap-2.5">
                <span className="rounded-full border border-[var(--accent-tint)] bg-[var(--accent-soft)] px-2.5 py-0.5 text-[0.72rem] font-semibold text-[var(--accent)]">
                  {etapasConcluidas}/{totalEtapas} subtarefas ·{" "}
                  <NumeroAnimado valor={tarefa.percentual_progresso} sufixo="%" />
                </span>
                <BarraProgresso percentual={tarefa.percentual_progresso} className="w-[68px]" altura={5} />
              </div>
            </div>

            <AnimatePresence initial={false}>
              {expandirSubtarefas ? (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.26, ease: CURVA_APPLE }}
                  className="overflow-hidden"
                >
                  <div className="tree-branches mt-2.5">
                    {tarefa.subtarefas.map((etapa) => (
                      <button
                        key={etapa.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          aoAlternarSubtarefa(tarefa.id, etapa.id, !etapa.concluida);
                        }}
                        className={`tree-node-agenda ${etapa.concluida ? "is-done" : ""}`}
                      >
                        <span className="flex min-w-0 flex-1 items-center gap-2">
                          <span
                            className={`grid h-[15px] w-[15px] shrink-0 place-items-center rounded-[5px] border-[1.5px] ${
                              etapa.concluida
                                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--w-100)]"
                                : "border-[var(--g-46)] bg-transparent text-transparent"
                            }`}
                          >
                            <Check size={10} strokeWidth={2.8} />
                          </span>
                          <span
                            className={`truncate ${
                              etapa.concluida ? "text-[var(--text-subtle)] line-through" : ""
                            }`}
                          >
                            {etapa.titulo}
                          </span>
                        </span>

                        <span className="font-agrave is-italic shrink-0 text-[0.72rem] text-[var(--text-subtle)]">
                          {etapa.concluida ? "concluída" : "pendente"}
                        </span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </>
        ) : !tarefa.dia_todo && minutosDuracao > 30 ? (
          <div className="mt-auto pt-2.5 text-[0.72rem] text-[var(--text-subtle)]">
            <span>
              {tarefa.horario} às {horarioTermino}
            </span>
          </div>
        ) : null}
      </article>
    </motion.div>
  );
}
