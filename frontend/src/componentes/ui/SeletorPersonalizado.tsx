import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { CURVA_APPLE } from "../../biblioteca/animacoes";

export interface OpcaoSeletor {
  valor: string;
  rotulo: string;
}

interface SeletorPersonalizadoProps {
  id?: string;
  valor: string;
  opcoes: OpcaoSeletor[];
  aoAlterar: (novoValor: string) => void;
  rotuloAria?: string;
  variante?: "pilula" | "campo";
  alinhamento?: "esquerda" | "direita";
  usarPortal?: boolean;
  className?: string;
}

interface PosicaoMenu {
  top?: number;
  bottom?: number;
  left: number;
  minWidth: number;
  abrirAcima: boolean;
}

export function SeletorPersonalizado({
  id,
  valor,
  opcoes,
  aoAlterar,
  rotuloAria,
  variante = "campo",
  alinhamento = "esquerda",
  usarPortal = true,
  className = "",
}: SeletorPersonalizadoProps) {
  const [aberto, setAberto] = useState(false);
  const [posicao, setPosicao] = useState<PosicaoMenu>({
    top: 0,
    left: 0,
    minWidth: 180,
    abrirAcima: false,
  });

  const gatilhoRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLUListElement | null>(null);

  const opcaoAtual = opcoes.find((o) => o.valor === valor) ?? opcoes[0];

  const atualizarPosicao = useCallback(() => {
    const botao = gatilhoRef.current;
    if (!botao) return;
    const rect = botao.getBoundingClientRect();
    const alturaEstimada = Math.min(opcoes.length * 38 + 14, 250);
    const espacoAbaixo = window.innerHeight - rect.bottom;
    const abrirAcima = espacoAbaixo < alturaEstimada && rect.top > alturaEstimada;
    const larguraMin = Math.max(rect.width, variante === "pilula" ? 185 : 160);

    let left = alinhamento === "direita" ? rect.right - larguraMin : rect.left;
    if (left + larguraMin > window.innerWidth - 12) {
      left = Math.max(12, window.innerWidth - larguraMin - 12);
    }
    if (left < 12) {
      left = 12;
    }

    setPosicao({
      top: abrirAcima ? undefined : rect.bottom + 6,
      bottom: abrirAcima ? window.innerHeight - rect.top + 6 : undefined,
      left,
      minWidth: larguraMin,
      abrirAcima,
    });
  }, [alinhamento, opcoes.length, variante]);

  useEffect(() => {
    if (!aberto) return;
    if (usarPortal) {
      atualizarPosicao();
    }

    function aoClicarFora(evento: MouseEvent) {
      const alvo = evento.target as Node | null;
      if (!alvo) return;
      if (gatilhoRef.current?.contains(alvo) || menuRef.current?.contains(alvo)) {
        return;
      }
      setAberto(false);
    }

    function aoPressionarTecla(evento: KeyboardEvent) {
      if (evento.key === "Escape") {
        setAberto(false);
        gatilhoRef.current?.focus();
      }
    }

    function aoRolarOuRedimensionar(evento: Event) {
      if (
        menuRef.current &&
        evento.target instanceof Node &&
        menuRef.current.contains(evento.target)
      ) {
        return;
      }
      setAberto(false);
    }

    document.addEventListener("mousedown", aoClicarFora);
    document.addEventListener("keydown", aoPressionarTecla);
    if (usarPortal) {
      window.addEventListener("resize", aoRolarOuRedimensionar);
      window.addEventListener("scroll", aoRolarOuRedimensionar, true);
    }

    return () => {
      document.removeEventListener("mousedown", aoClicarFora);
      document.removeEventListener("keydown", aoPressionarTecla);
      if (usarPortal) {
        window.removeEventListener("resize", aoRolarOuRedimensionar);
        window.removeEventListener("scroll", aoRolarOuRedimensionar, true);
      }
    };
  }, [aberto, atualizarPosicao, usarPortal]);

  const estiloGatilho =
    variante === "pilula"
      ? `inline-flex h-8 cursor-pointer items-center justify-between gap-2 rounded-full border px-3.5 font-outfit text-[0.78rem] font-medium whitespace-nowrap transition-all outline-none ${
          aberto
            ? "border-[var(--accent)] bg-[var(--w-100)] text-[var(--text-strong)] shadow-[0_0_0_3px_rgba(var(--accent-rgb),0.12)]"
            : "border-[var(--g-84)] bg-[var(--w-96)] text-[var(--text-strong)] hover:border-[var(--g-70)] hover:bg-[var(--w-100)]"
        }`
      : `flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-[12px] border px-3 font-outfit text-[0.86rem] text-left transition-all outline-none ${
          aberto
            ? "border-[var(--accent)] bg-[var(--w-100)] text-[var(--text-strong)] shadow-[0_0_0_3px_rgba(var(--accent-rgb),0.12)]"
            : "border-[var(--g-80)] bg-[var(--w-100)] text-[var(--text-strong)] hover:border-[var(--g-62)]"
        }`;

  const listaOpcoes = (
    <AnimatePresence>
      {aberto ? (
        <motion.ul
          ref={menuRef}
          role="listbox"
          aria-label={rotuloAria}
          initial={{ opacity: 0, y: posicao.abrirAcima && usarPortal ? 6 : -6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: posicao.abrirAcima && usarPortal ? 4 : -4, scale: 0.98 }}
          transition={{ duration: 0.16, ease: CURVA_APPLE }}
          style={
            usarPortal
              ? {
                  position: "fixed",
                  top: posicao.top,
                  bottom: posicao.bottom,
                  left: posicao.left,
                  minWidth: posicao.minWidth,
                }
              : undefined
          }
          className={`${
            usarPortal ? "" : "absolute top-[calc(100%+6px)] right-0 left-0"
          } z-[120] m-0 max-h-[250px] list-none overflow-y-auto rounded-[16px] border border-[var(--g-80)] bg-[var(--w-100)] p-1.5 shadow-[0_14px_34px_-10px_rgba(32,34,42,0.18),0_4px_12px_rgba(32,34,42,0.06)]`}
        >
          {opcoes.map((opcao) => {
            const selecionada = opcao.valor === valor;
            return (
              <li key={opcao.valor} role="none">
                <button
                  type="button"
                  role="option"
                  aria-selected={selecionada}
                  onClick={() => {
                    aoAlterar(opcao.valor);
                    setAberto(false);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-[11px] px-3 py-2 text-left font-outfit text-[0.82rem] transition-colors ${
                    selecionada
                      ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent-deep)]"
                      : "font-medium text-[var(--text-body)] hover:bg-[var(--w-94)] hover:text-[var(--text-strong)]"
                  }`}
                >
                  <span className="truncate">{opcao.rotulo}</span>
                  {selecionada ? (
                    <Check size={14} strokeWidth={2.4} className="shrink-0 text-[var(--accent)]" />
                  ) : null}
                </button>
              </li>
            );
          })}
        </motion.ul>
      ) : null}
    </AnimatePresence>
  );

  return (
    <div className={usarPortal ? "contents" : "relative"}>
      <button
        ref={gatilhoRef}
        id={id}
        type="button"
        role="combobox"
        aria-expanded={aberto}
        aria-haspopup="listbox"
        aria-label={rotuloAria}
        onClick={() => setAberto((estado) => !estado)}
        className={`${estiloGatilho} ${className}`}
      >
        <span className="truncate">{opcaoAtual?.rotulo ?? ""}</span>
        <ChevronDown
          size={variante === "pilula" ? 14 : 15}
          strokeWidth={2}
          className={`shrink-0 transition-transform duration-200 ${
            aberto ? "rotate-180 text-[var(--accent)]" : "text-[var(--text-subtle)]"
          }`}
        />
      </button>

      {usarPortal && typeof document !== "undefined"
        ? createPortal(listaOpcoes, document.body)
        : listaOpcoes}
    </div>
  );
}
