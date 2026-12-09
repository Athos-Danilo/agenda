import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { CURVA_APPLE } from "../../biblioteca/animacoes";
import {
  formatarMesAno,
  formatarTituloDia,
  gerarGradeMes,
  obterDataHojeIso,
  obterNomesDiasSemana,
  somarDiasIso,
} from "../../biblioteca/datas";
import { NumeroAnimado, TextoComTransicao } from "../../componentes/ui/TextoAnimado";
import { usarInterface } from "../../estados/usarInterface";
import { usarSessao } from "../../estados/usarSessao";
import type { MarcadorCalendario } from "../../tipos/dominio";

const MESES_CURTOS = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
];

interface PainelCalendarioProps {
  marcadoresMes: Record<string, MarcadorCalendario>;
  aoMudarMesVisivel: (ano: number, mes: number) => void;
}

export function PainelCalendario({
  marcadoresMes,
  aoMudarMesVisivel,
}: PainelCalendarioProps) {
  const { preferencias, usuario } = usarSessao();
  const {
    dataSelecionada,
    definirDataSelecionada,
  } = usarInterface();

  const [anoBase, mesBase] = dataSelecionada.split("-").map(Number);
  const [anoVisivel, setAnoVisivel] = useState(anoBase);
  const [mesVisivel, setMesVisivel] = useState(mesBase);
  const [seletorMesAberto, setSeletorMesAberto] = useState(false);
  const [anoPopover, setAnoPopover] = useState(anoBase);
  const containerSeletorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAnoVisivel(anoBase);
    setMesVisivel(mesBase);
  }, [anoBase, mesBase]);

  useEffect(() => {
    aoMudarMesVisivel(anoVisivel, mesVisivel);
  }, [anoVisivel, mesVisivel, aoMudarMesVisivel]);

  useEffect(() => {
    if (!seletorMesAberto) return;

    function aoClicarFora(evento: MouseEvent) {
      if (
        containerSeletorRef.current &&
        !containerSeletorRef.current.contains(evento.target as Node)
      ) {
        setSeletorMesAberto(false);
      }
    }

    function aoPressionarTecla(evento: KeyboardEvent) {
      if (evento.key === "Escape") {
        setSeletorMesAberto(false);
      }
    }

    document.addEventListener("mousedown", aoClicarFora);
    document.addEventListener("keydown", aoPressionarTecla);
    return () => {
      document.removeEventListener("mousedown", aoClicarFora);
      document.removeEventListener("keydown", aoPressionarTecla);
    };
  }, [seletorMesAberto]);

  const hojeIso = obterDataHojeIso();
  const [anoHoje, mesHoje] = hojeIso.split("-").map(Number);
  const diasSemana = obterNomesDiasSemana(preferencias.inicio_semana);
  const grade = gerarGradeMes(anoVisivel, mesVisivel, preferencias.inicio_semana);
  const nomeMesVisivel = formatarMesAno(anoVisivel, mesVisivel);
  const visualizandoHoje =
    dataSelecionada === hojeIso && anoVisivel === anoHoje && mesVisivel === mesHoje;

  const resumoMes = useMemo(() => {
    const prefixo = `${anoVisivel}-${String(mesVisivel).padStart(2, "0")}-`;
    let totalTarefas = 0;
    let totalCompostas = 0;
    let diasComTarefas = 0;
    let diasConcluidos = 0;

    for (const [dataChave, info] of Object.entries(marcadoresMes)) {
      if (!dataChave.startsWith(prefixo) || info.total_tarefas <= 0) continue;
      diasComTarefas += 1;
      totalTarefas += info.total_tarefas;
      totalCompostas += info.total_compostas;
      if (info.todas_concluidas) {
        diasConcluidos += 1;
      }
    }

    return { totalTarefas, totalCompostas, diasComTarefas, diasConcluidos };
  }, [marcadoresMes, anoVisivel, mesVisivel]);

  function escolherMes(mesBaseUm: number) {
    setAnoVisivel(anoPopover);
    setMesVisivel(mesBaseUm);
    setSeletorMesAberto(false);
  }

  function irParaHoje() {
    definirDataSelecionada(hojeIso);
    setAnoVisivel(anoHoje);
    setMesVisivel(mesHoje);
    setAnoPopover(anoHoje);
    setSeletorMesAberto(false);
  }

  return (
    <aside className="calendar-column" aria-label="Painel do calendário e resumo">
      <section className="calendar-panel" aria-label="Calendário do mês">
        <div>
          {/* Cabecalho do dia com cor de destaque e navegacao diaria */}
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <h2 className="font-outfit fw-600 m-0 text-[1.02rem] text-[var(--accent)]">
              <TextoComTransicao chave={dataSelecionada}>
                {formatarTituloDia(dataSelecionada)}
              </TextoComTransicao>
            </h2>

            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={() => definirDataSelecionada(somarDiasIso(dataSelecionada, -1))}
                aria-label="Dia anterior"
                title="Dia anterior"
                className="grid h-[26px] w-[26px] place-items-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
              >
                <ChevronLeft size={15} />
              </button>
              <button
                type="button"
                onClick={() => definirDataSelecionada(somarDiasIso(dataSelecionada, 1))}
                aria-label="Próximo dia"
                title="Próximo dia"
                className="grid h-[26px] w-[26px] place-items-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>

          {/* Seletor de mes limpo e nitido sem setas duplicadas */}
          <div ref={containerSeletorRef} className="relative mb-3.5">
            <button
              type="button"
              onClick={() => {
                if (!seletorMesAberto) setAnoPopover(anoVisivel);
                setSeletorMesAberto((v) => !v);
              }}
              aria-expanded={seletorMesAberto}
              aria-haspopup="dialog"
              aria-label={`Alterar mês (${nomeMesVisivel})`}
              className={`inline-flex h-8 w-full items-center justify-between gap-2 rounded-[12px] border px-3 transition-all ${
                seletorMesAberto
                  ? "border-[var(--accent)] bg-[var(--w-100)] ring-3 ring-[var(--accent-soft)]"
                  : "border-[var(--g-84)] bg-[var(--w-94)] hover:border-[var(--accent-tint)] hover:bg-[var(--w-100)]"
              }`}
            >
              <span className="font-outfit fw-600 text-[0.94rem] text-[var(--text-strong)]">
                {nomeMesVisivel}
              </span>
              <ChevronDown
                size={15}
                className={`shrink-0 text-[var(--accent)] transition-transform duration-200 ${
                  seletorMesAberto ? "rotate-180" : ""
                }`}
              />
            </button>

            <AnimatePresence>
              {seletorMesAberto ? (
                <motion.div
                  role="dialog"
                  aria-label="Escolher mês e ano"
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.16, ease: CURVA_APPLE }}
                  className="absolute top-[calc(100%+6px)] right-0 left-0 z-40 rounded-[16px] border border-[var(--g-80)] bg-[var(--w-100)] p-2.5 shadow-[var(--shadow-md)]"
                >
                  <div className="mb-2 flex items-center justify-between border-b border-[var(--w-91)] pb-2">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="Ano anterior"
                        onClick={() => setAnoPopover((a) => a - 1)}
                        className="grid h-6 w-6 place-items-center rounded-full text-[var(--text-muted)] hover:bg-[var(--w-91)] hover:text-[var(--text-strong)]"
                      >
                        <ChevronLeft size={14} />
                      </button>
                      <span className="font-outfit fw-600 px-1 text-[0.86rem] text-[var(--text-strong)]">
                        {anoPopover}
                      </span>
                      <button
                        type="button"
                        aria-label="Próximo ano"
                        onClick={() => setAnoPopover((a) => a + 1)}
                        className="grid h-6 w-6 place-items-center rounded-full text-[var(--text-muted)] hover:bg-[var(--w-91)] hover:text-[var(--text-strong)]"
                      >
                        <ChevronRight size={14} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={irParaHoje}
                      className="font-outfit fw-600 rounded-full border border-[var(--accent-tint)] bg-[var(--accent-soft)] px-2.5 py-0.5 text-[0.7rem] text-[var(--accent)] transition-colors hover:bg-[var(--accent-tint)]"
                    >
                      Hoje
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-1">
                    {MESES_CURTOS.map((sigla, indice) => {
                      const mesNumero = indice + 1;
                      const selecionado = mesNumero === mesVisivel && anoPopover === anoVisivel;
                      const ehMesAtual = mesNumero === mesHoje && anoPopover === anoHoje;
                      return (
                        <button
                          key={sigla}
                          type="button"
                          onClick={() => escolherMes(mesNumero)}
                          className={`font-outfit rounded-[10px] py-1.5 text-[0.78rem] transition-colors ${
                            selecionado
                              ? "border border-[var(--accent-tint)] bg-[var(--accent-soft)] font-semibold text-[var(--accent)]"
                              : ehMesAtual
                                ? "border border-[var(--g-80)] bg-[var(--w-94)] font-semibold text-[var(--text-strong)] hover:border-[var(--accent-tint)]"
                                : "border border-transparent font-medium text-[var(--text-body)] hover:bg-[var(--w-94)] hover:text-[var(--text-strong)]"
                          }`}
                        >
                          {sigla}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          <div>
            <div
              className="font-outfit fw-500 mb-2 grid grid-cols-7 text-center text-[0.72rem] text-[var(--text-subtle)]"
              aria-hidden="true"
            >
              {diasSemana.map((sigla) => (
                <span key={sigla}>{sigla}</span>
              ))}
            </div>

            <div
              className="grid grid-cols-7 gap-x-0.5 gap-y-1 text-center"
              role="grid"
              aria-label="Calendário do mês"
            >
              {grade.map((celula) => {
                if (!celula.dataIso || celula.diaNumero === null) {
                  return (
                    <span key={celula.chave} className="cal-day-btn pointer-events-none" />
                  );
                }
                const selecionada = celula.dataIso === dataSelecionada;
                const ehHoje = celula.dataIso === hojeIso;
                const marcador = marcadoresMes[celula.dataIso];
                const temTarefas = Boolean(marcador && marcador.total_tarefas > 0);

                return (
                  <motion.button
                    key={celula.chave}
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => definirDataSelecionada(celula.dataIso!)}
                    className={`cal-day-btn ${selecionada ? "is-selected" : ""} ${
                      ehHoje ? "is-today" : ""
                    } ${temTarefas ? "has-tasks" : ""}`}
                  >
                    {celula.diaNumero}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Card inferior: resumo do mes visivel e legenda */}
      <section className="calendar-summary-card" aria-label="Resumo do mês no calendário">
        <div className="flex items-center justify-between gap-2">
          <span className="font-bogle text-[0.65rem] tracking-[0.11em] text-[var(--accent)]">
            PANORAMA DO MÊS
          </span>
          <span className="font-outfit fw-600 rounded-full border border-[var(--g-84)] bg-[var(--w-94)] px-2 py-0.5 text-[0.68rem] text-[var(--text-muted)]">
            {MESES_CURTOS[mesVisivel - 1]} {anoVisivel}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-[14px] border border-[var(--accent-tint)] bg-[var(--accent-soft)] px-3 py-2.5">
            <strong className="font-bogle block text-[1.22rem] leading-none text-[var(--accent)]">
              <NumeroAnimado valor={resumoMes.totalTarefas} />
            </strong>
            <span className="font-outfit fw-500 mt-1 block text-[0.72rem] text-[var(--accent-deep)]">
              {resumoMes.totalTarefas === 1 ? "Tarefa no mês" : "Tarefas no mês"}
            </span>
          </div>

          <div className="rounded-[14px] border border-[var(--g-84)] bg-[var(--w-94)] px-3 py-2.5">
            <strong className="font-bogle block text-[1.22rem] leading-none text-[var(--text-strong)]">
              <NumeroAnimado valor={resumoMes.diasComTarefas} />
            </strong>
            <span className="font-outfit fw-500 mt-1 block text-[0.72rem] text-[var(--text-muted)]">
              {resumoMes.diasComTarefas === 1 ? "Dia com agenda" : "Dias com agenda"}
            </span>
          </div>
        </div>

        <p className="font-outfit m-0 text-[0.77rem] leading-[1.45] text-[var(--text-muted)]">
          {resumoMes.totalTarefas > 0 ? (
            <>
              <strong className="fw-600 text-[var(--text-strong)]">
                {resumoMes.totalCompostas}{" "}
                {resumoMes.totalCompostas === 1 ? "composta" : "compostas"}
              </strong>{" "}
              ·{" "}
              {resumoMes.diasConcluidos === 1
                ? "1 dia totalmente concluído"
                : `${resumoMes.diasConcluidos} dias totalmente concluídos`}
            </>
          ) : (
            "Nenhuma tarefa marcada para este mês ainda."
          )}
        </p>

        <div
          className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-[var(--w-91)] pt-2.5 text-[0.71rem] text-[var(--text-muted)]"
          aria-label="Legenda do calendário"
        >
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-[4px] border border-[var(--accent-tint)] bg-[var(--accent-soft)]"
              aria-hidden="true"
            />
            <span>Selecionado</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-[4px] border border-[var(--accent-tint)] bg-[var(--w-100)]"
              aria-hidden="true"
            />
            <span>Hoje</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-1.5 w-1.5 rounded-full bg-[var(--g-46)]"
              aria-hidden="true"
            />
            <span>Com tarefas</span>
          </span>
        </div>

        {!visualizandoHoje ? (
          <button
            type="button"
            onClick={irParaHoje}
            className="pill-btn pill-btn-soft pill-btn-sm w-full justify-center"
          >
            Voltar para Hoje
          </button>
        ) : usuario?.foco ? (
          <div className="flex items-center justify-between gap-2 rounded-[12px] border border-[var(--g-84)] bg-[var(--w-94)] px-2.5 py-1.5 text-[0.73rem]">
            <span className="text-[var(--text-subtle)]">Foco ativo</span>
            <strong className="font-outfit fw-600 truncate text-[var(--text-strong)]">
              {usuario.foco}
            </strong>
          </div>
        ) : null}
      </section>
    </aside>
  );
}
