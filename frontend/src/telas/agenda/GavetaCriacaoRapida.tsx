import { useEffect, useState } from "react";
import { AlertCircle, Check } from "lucide-react";
import { Link } from "react-router";

import { ErroApi } from "../../biblioteca/api";
import { GavetaResponsiva } from "../../componentes/ui/GavetaResponsiva";
import { SeletorPersonalizado } from "../../componentes/ui/SeletorPersonalizado";
import { usarSessao } from "../../estados/usarSessao";
import type { TarefaEntrada } from "../../tipos/dominio";

interface GavetaCriacaoRapidaProps {
  aberto: boolean;
  dataSelecionada: string;
  salvando: boolean;
  aoFechar: () => void;
  aoSalvar: (dados: TarefaEntrada) => Promise<void>;
}

const DURACOES = ["30min", "45min", "1h", "1h 30m", "2h"];

export function GavetaCriacaoRapida({
  aberto,
  dataSelecionada,
  salvando,
  aoFechar,
  aoSalvar,
}: GavetaCriacaoRapidaProps) {
  const { preferencias } = usarSessao();

  const [titulo, setTitulo] = useState("");
  const [diaTodo, setDiaTodo] = useState(false);
  const [horario, setHorario] = useState("11:00");
  const [duracao, setDuracao] = useState(preferencias.duracao_padrao || "1h");
  const [textoSubtarefas, setTextoSubtarefas] = useState("");
  const [erroTitulo, setErroTitulo] = useState("");
  const [erroEnvio, setErroEnvio] = useState("");

  useEffect(() => {
    if (aberto) {
      setDiaTodo(false);
      setDuracao(preferencias.duracao_padrao || "1h");
      setErroTitulo("");
      setErroEnvio("");
    }
  }, [aberto, preferencias.duracao_padrao]);

  async function enviarFormulario(e: React.FormEvent) {
    e.preventDefault();
    const tituloLimpo = titulo.trim();
    if (!tituloLimpo) {
      setErroTitulo("Digite um título para adicionar à agenda.");
      return;
    }

    setErroEnvio("");

    const subtarefas = textoSubtarefas
      .split("\n")
      .map((linha) => linha.trim())
      .filter(Boolean)
      .map((linha) => ({
        titulo: linha,
        concluida: false,
      }));

    try {
      await aoSalvar({
        titulo: tituloLimpo,
        descricao: "",
        data_agendada: dataSelecionada,
        dia_todo: diaTodo,
        horario: diaTodo ? "00:00" : horario,
        duracao: diaTodo ? "Dia todo" : duracao,
        subtarefas,
      });

      setTitulo("");
      setDiaTodo(false);
      setTextoSubtarefas("");
    } catch (erro) {
      setErroEnvio(erro instanceof ErroApi ? erro.message : "Não foi possível salvar a tarefa.");
    }
  }

  return (
    <GavetaResponsiva
      aberto={aberto}
      aoFechar={aoFechar}
      kicker="ADICIONAR NA AGENDA"
      titulo="Nova Tarefa Rápida"
      descricao="Agende diretamente no dia selecionado com subtarefas opcionais."
    >
      <form onSubmit={enviarFormulario} className="flex flex-col gap-3.5" noValidate>
        <div>
          <label
            htmlFor="qcTitulo"
            className="font-outfit fw-600 mb-1.5 block text-[0.8rem] text-[var(--text-strong)]"
          >
            Título da tarefa
          </label>
          <input
            id="qcTitulo"
            type="text"
            value={titulo}
            onChange={(e) => {
              setTitulo(e.target.value);
              setErroTitulo("");
              setErroEnvio("");
            }}
            placeholder="Ex.: Revisar entrega da semana"
            className="font-outfit h-[42px] w-full rounded-[13px] border border-[var(--g-70)] bg-[var(--w-100)] px-3 text-[0.88rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)]"
          />
          {erroTitulo ? (
            <p className="m-0 mt-1 text-[0.76rem] font-semibold text-[var(--accent-deep)]">
              {erroTitulo}
            </p>
          ) : null}
        </div>

        <label
          htmlFor="qcDiaTodo"
          className={`flex cursor-pointer items-center gap-3 rounded-[13px] border px-3 py-2.5 transition-all ${
            diaTodo
              ? "border-[var(--accent-tint)] bg-[var(--accent-soft)]"
              : "border-[var(--g-80)] bg-[var(--w-98)] hover:border-[var(--g-62)]"
          }`}
        >
          <input
            id="qcDiaTodo"
            type="checkbox"
            checked={diaTodo}
            onChange={(e) => {
              setDiaTodo(e.target.checked);
              setErroEnvio("");
            }}
            className="sr-only"
          />
          <span
            aria-hidden="true"
            className={`grid h-5 w-5 shrink-0 place-items-center rounded-[6px] border-[1.7px] transition-all ${
              diaTodo
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--w-100)]"
                : "border-[var(--g-46)] bg-[var(--w-100)] text-transparent"
            }`}
          >
            <Check size={12} strokeWidth={2.7} />
          </span>
          <span className="min-w-0 flex-1">
            <strong className="font-outfit fw-600 block text-[0.82rem] text-[var(--text-strong)]">
              O dia todo
            </strong>
            <span className="font-agrave is-italic block text-[0.74rem] text-[var(--text-subtle)]">
              Sem horário definido; fica empilhada no topo da agenda.
            </span>
          </span>
        </label>

        {!diaTodo ? (
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label
                htmlFor="qcHorario"
                className="font-outfit fw-600 mb-1.5 block text-[0.8rem] text-[var(--text-strong)]"
              >
                Horário
              </label>
              <input
                id="qcHorario"
                type="time"
                value={horario}
                onChange={(e) => {
                  setHorario(e.target.value);
                  setErroEnvio("");
                }}
                className="font-outfit h-[42px] w-full rounded-[13px] border border-[var(--g-70)] bg-[var(--w-100)] px-3 text-[0.88rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label
                htmlFor="qcDuracao"
                className="font-outfit fw-600 mb-1.5 block text-[0.8rem] text-[var(--text-strong)]"
              >
                Duração
              </label>
              <SeletorPersonalizado
                id="qcDuracao"
                variante="campo"
                usarPortal={false}
                valor={duracao}
                aoAlterar={(novoValor) => {
                  setDuracao(novoValor);
                  setErroEnvio("");
                }}
                opcoes={DURACOES.map((d) => ({ valor: d, rotulo: d }))}
                className="!h-[42px] rounded-[13px] border-[var(--g-70)] text-[0.88rem]"
              />
            </div>
          </div>
        ) : null}

        <div>
          <label
            htmlFor="qcSubtarefas"
            className="font-outfit fw-600 mb-1.5 block text-[0.8rem] text-[var(--text-strong)]"
          >
            Subtarefas componentes{" "}
            <span className="font-agrave fw-400 is-italic text-[var(--text-muted)]">
              (opcional, uma por linha)
            </span>
          </label>
          <textarea
            id="qcSubtarefas"
            rows={3}
            value={textoSubtarefas}
            onChange={(e) => setTextoSubtarefas(e.target.value)}
            placeholder={"Ex.:\nPreparar roteiro\nEnviar para revisão"}
            className="font-outfit w-full rounded-[13px] border border-[var(--g-70)] bg-[var(--w-100)] px-3 py-2 text-[0.86rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)]"
          />
        </div>

        {erroEnvio ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-[12px] border border-[#fecaca] bg-[#fef2f2] px-3 py-2.5 text-[0.8rem] font-medium text-[#b91c1c]"
          >
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{erroEnvio}</span>
          </div>
        ) : null}

        <div className="mt-1 flex flex-col gap-2">
          <button
            type="submit"
            disabled={salvando}
            className="pill-btn pill-btn-primary pill-btn-lg pill-btn-full"
          >
            {salvando ? "Salvando..." : "Salvar na Agenda"}
          </button>
          <Link
            to={`/tarefas/nova?data=${dataSelecionada}${diaTodo ? "&diaTodo=1" : ""}`}
            onClick={aoFechar}
            className="pill-btn pill-btn-outline pill-btn-lg pill-btn-full"
          >
            Abrir cadastro completo
          </Link>
        </div>
      </form>
    </GavetaResponsiva>
  );
}
