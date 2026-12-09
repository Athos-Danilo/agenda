import { formatarDataCurta } from "../../biblioteca/datas";
import { TextoComTransicao } from "../../componentes/ui/TextoAnimado";
import type { SubtarefaEntrada } from "../../tipos/dominio";

interface CartaoPreviaAoVivoProps {
  titulo: string;
  descricao: string;
  dataAgendada: string;
  horario: string;
  duracao: string;
  diaTodo?: boolean;
  etapas: SubtarefaEntrada[];
}

export function CartaoPreviaAoVivo({
  titulo,
  descricao,
  dataAgendada,
  horario,
  duracao,
  diaTodo = false,
  etapas,
}: CartaoPreviaAoVivoProps) {
  const composta = etapas.length > 0;
  const concluidas = etapas.filter((e) => e.concluida).length;
  const rotuloTipo = composta ? `Composta (${etapas.length} etapas)` : "Tarefa simples";

  return (
    <aside className="flex flex-col gap-3.5 md:sticky md:top-0" aria-label="Pré-visualização em tempo real">
      <div className="rounded-[18px] border border-[var(--g-84)] bg-[var(--w-98)] p-4.5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="font-bogle text-[0.68rem] tracking-[0.12em] text-[var(--accent)]">
            PRÉ-VISUALIZAÇÃO AO VIVO
          </span>
          <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[0.72rem] font-semibold text-[var(--accent)]">
            <TextoComTransicao chave={rotuloTipo}>{rotuloTipo}</TextoComTransicao>
          </span>
        </div>

        <div
          className={`rounded-[15px] border border-[var(--g-80)] bg-[var(--w-100)] p-3.5 shadow-[var(--shadow-xs)] ${
            composta ? "border-l-[3px] border-l-[var(--accent)]" : ""
          }`}
        >
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-[0.78rem] font-semibold text-[var(--text-muted)]">
              {diaTodo ? "Dia todo" : `${horario || "11:00"} | ${duracao || "1h"}`}
            </span>
          </div>

          <h3 className="m-0 text-[0.98rem] font-semibold text-[var(--text-strong)]">
            {titulo.trim() || "Título da tarefa aparecerá aqui"}
          </h3>

          {descricao.trim() ? (
            <p className="font-agrave m-0 mt-1 text-[0.84rem] text-[var(--text-muted)]">
              {descricao}
            </p>
          ) : null}

          {composta ? (
            <div className="mt-3 flex flex-col gap-1.5 border-t border-[var(--g-88)] pt-2.5">
              <div className="flex items-center justify-between text-[0.73rem] font-semibold text-[var(--accent)]">
                <span>Subtarefas</span>
                <span>
                  {concluidas}/{etapas.length}
                </span>
              </div>
              {etapas.slice(0, 4).map((etapa, idx) => (
                <div
                  key={etapa.id ?? `${idx}-${etapa.titulo}`}
                  className="rounded-[9px] border border-[var(--g-88)] bg-[var(--w-96)] px-2.5 py-1.5 text-[0.78rem] text-[var(--text-body)]"
                >
                  {etapa.titulo}
                </div>
              ))}
              {etapas.length > 4 ? (
                <span className="text-[0.72rem] text-[var(--text-subtle)]">
                  + {etapas.length - 4} etapa(s) adicional(is)
                </span>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="mt-3.5 flex flex-col gap-1.5 border-t border-[var(--g-88)] pt-3">
          <div className="flex items-center justify-between text-[0.78rem] text-[var(--text-muted)]">
            <span>Data agendada</span>
            <strong className="font-semibold text-[var(--text-strong)]">
              {dataAgendada ? formatarDataCurta(dataAgendada) : "Hoje"}
            </strong>
          </div>
          <div className="flex items-center justify-between text-[0.78rem] text-[var(--text-muted)]">
            <span>Tipo</span>
            <strong className="font-semibold text-[var(--text-strong)]">
              {diaTodo ? "O dia todo" : "Tarefa padrão"}
            </strong>
          </div>
          <div className="flex items-center justify-between text-[0.78rem] text-[var(--text-muted)]">
            <span>Composição</span>
            <strong className="font-semibold text-[var(--text-strong)]">
              {composta ? `${etapas.length} etapa(s)` : "Nenhuma etapa"}
            </strong>
          </div>
        </div>
      </div>

      <div className="rounded-[18px] border border-[var(--g-84)] bg-[var(--w-98)] p-4.5">
        <span className="font-bogle text-[0.68rem] tracking-[0.12em] text-[var(--accent)]">
          COMO FUNCIONA
        </span>
        <p className="font-agrave m-0 mt-1.5 text-[0.83rem] leading-[1.55] text-[var(--text-muted)]">
          Tarefas sem etapas aparecem como blocos diretos na agenda. Ao incluir subtarefas, a tarefa
          se transforma automaticamente em uma entrega composta com barra de progresso em tempo real.
        </p>
      </div>
    </aside>
  );
}
