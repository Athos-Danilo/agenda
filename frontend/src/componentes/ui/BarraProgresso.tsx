import { motion } from "motion/react";

import { CURVA_APPLE } from "../../biblioteca/animacoes";

export function BarraProgresso({
  percentual,
  className = "",
  altura = 6,
}: {
  percentual: number;
  className?: string;
  altura?: number;
}) {
  const valorSeguro = Math.max(0, Math.min(100, Math.round(percentual)));

  return (
    <div
      className={`overflow-hidden rounded-full bg-[var(--g-88)] ${className}`}
      style={{ height: `${altura}px` }}
      aria-hidden="true"
    >
      <motion.div
        className="h-full rounded-full"
        style={{
          background: "linear-gradient(90deg, var(--accent) 0%, #338ae0 100%)",
        }}
        initial={false}
        animate={{ width: `${valorSeguro}%` }}
        transition={{ duration: 0.4, ease: CURVA_APPLE }}
      />
    </div>
  );
}
