import type { ReactNode } from "react";
import { motion } from "motion/react";

import { CURVA_APPLE } from "../../biblioteca/animacoes";

interface EstadoVazioProps {
  icone: ReactNode;
  etiqueta?: string;
  titulo: string;
  descricao: string;
  acoes?: ReactNode;
  compacto?: boolean;
}

/**
 * Cartão centralizado para estados sem itens ou sem resultados de busca.
 */
export function EstadoVazio({
  icone,
  etiqueta,
  titulo,
  descricao,
  acoes,
  compacto = false,
}: EstadoVazioProps) {
  return (
    <div
      className={
        compacto
          ? "py-2"
          : "flex flex-1 flex-col items-center justify-center py-6 md:py-8"
      }
    >
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: CURVA_APPLE }}
        className={`w-full text-center border border-[var(--g-84)] bg-[radial-gradient(ellipse_at_top,var(--accent-soft)_0%,var(--w-100)_68%)] ${
          compacto
            ? "rounded-[18px] px-4 py-6 shadow-[var(--shadow-xs)]"
            : "max-w-[460px] rounded-[24px] px-6 py-8 shadow-[var(--shadow-sm)]"
        }`}
      >
        <div
          className={`mx-auto inline-flex items-center justify-center rounded-[22px] border border-[var(--accent-tint)] bg-[var(--accent-soft)] ${
            compacto ? "mb-3 h-[58px] w-[58px]" : "mb-4 h-[72px] w-[72px]"
          }`}
          aria-hidden="true"
        >
          <div
            className={`relative grid place-items-center rounded-[15px] border border-[var(--accent-tint)] bg-[var(--w-100)] text-[var(--accent)] shadow-[var(--shadow-xs)] ${
              compacto ? "h-[42px] w-[42px]" : "h-[52px] w-[52px]"
            }`}
          >
            {icone}
            <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full border-2 border-[var(--w-100)] bg-[var(--accent)]" />
          </div>
        </div>

        {etiqueta ? (
          <div className="mb-2.5">
            <span className="font-outfit inline-flex items-center rounded-full border border-[var(--accent-tint)] bg-[var(--accent-soft)] px-3 py-0.5 text-[0.72rem] font-semibold text-[var(--accent)]">
              {etiqueta}
            </span>
          </div>
        ) : null}

        <h3
          className={`font-outfit fw-600 m-0 tracking-[-0.015em] text-[var(--text-strong)] ${
            compacto ? "text-[0.96rem]" : "text-[1.14rem]"
          }`}
        >
          {titulo}
        </h3>

        <p
          className={`font-outfit mx-auto m-0 mt-2 max-w-[38ch] leading-[1.6] text-[var(--text-muted)] ${
            compacto ? "text-[0.82rem]" : "text-[0.88rem]"
          }`}
        >
          {descricao}
        </p>

        {acoes ? (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            {acoes}
          </div>
        ) : null}
      </motion.div>
    </div>
  );
}
