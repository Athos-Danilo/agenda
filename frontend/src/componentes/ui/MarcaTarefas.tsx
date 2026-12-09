import { motion } from "motion/react";

import { CURVA_APPLE } from "../../biblioteca/animacoes";

export function IconeLogoTarefas({ tamanho = 24 }: { tamanho?: number }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2.5" y="3.5" width="19" height="17" rx="5" stroke="currentColor" strokeWidth="1.65" />
      <path d="M7.5 2V5M16.5 2V5M3 9H21" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
      <rect x="7.2" y="12.2" width="4.4" height="4.4" rx="1.3" fill="var(--accent)" />
      <path d="M13.8 14.4H17.2" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
    </svg>
  );
}

export function MarcaTarefas({ compacto = false }: { compacto?: boolean }) {
  return (
    <motion.div
      className="inline-flex justify-center"
      initial={{ opacity: 0, y: 16, scale: 0.92, filter: "blur(8px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      transition={{ duration: 0.72, ease: CURVA_APPLE }}
    >
      <div className={`hero-brand-pill ${compacto ? "py-2 pr-5 pl-2.5" : ""}`}>
        <span className="hero-brand-icon" aria-hidden="true">
          <IconeLogoTarefas tamanho={compacto ? 22 : 25} />
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1 rounded-[17px] border-[1.5px] border-[var(--accent)]"
            initial={{ opacity: 0.55, scale: 0.92 }}
            animate={{ opacity: 0, scale: 1.24 }}
            transition={{ duration: 1.2, delay: 0.35, ease: CURVA_APPLE }}
          />
        </span>

        <span className="inline-flex items-baseline">
          <span className="wordmark-main font-bogle">TAREFAS</span>
        </span>

        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 w-[45%] -skew-x-[18deg]"
          style={{
            background:
              "linear-gradient(105deg, transparent 0%, rgba(255,255,255,0.75) 50%, transparent 100%)",
          }}
          initial={{ left: "-65%" }}
          animate={{ left: "145%" }}
          transition={{ duration: 1.1, delay: 0.42, ease: CURVA_APPLE }}
        />
      </div>
    </motion.div>
  );
}
