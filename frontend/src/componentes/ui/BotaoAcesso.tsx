import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { motion } from "motion/react";

export function BotaoAcesso({
  rotulo,
  icone,
  variante = "safira",
  larguraTotal = false,
  desabilitado = false,
  aoClicar,
  tipo = "button",
}: {
  rotulo: string;
  icone?: ReactNode;
  variante?: "claro" | "safira";
  larguraTotal?: boolean;
  desabilitado?: boolean;
  aoClicar?: () => void;
  tipo?: "button" | "submit";
}) {
  const classeVariante = variante === "claro" ? "btn-sso-light" : "btn-sso-accent";

  return (
    <motion.button
      type={tipo}
      disabled={desabilitado}
      onClick={aoClicar}
      whileTap={desabilitado ? undefined : { scale: 0.975 }}
      className={`btn-sso ${classeVariante} ${larguraTotal ? "w-full" : ""}`}
    >
      {icone ? <span className="sso-icone-marca inline-flex items-center">{icone}</span> : null}
      <span className="font-outfit fw-600 text-[0.96rem] leading-none">{rotulo}</span>
      <ChevronRight className="sso-chevron" size={15} strokeWidth={2.1} aria-hidden="true" />
    </motion.button>
  );
}
