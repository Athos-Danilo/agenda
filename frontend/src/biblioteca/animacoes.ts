import type { Transition } from "motion/react";

export const CURVA_APPLE = [0.22, 1, 0.36, 1] as const;

export const TRANSICAO_SUAVE: Transition = {
  duration: 0.42,
  ease: CURVA_APPLE,
};

export const MOLA_APPLE: Transition = {
  type: "spring",
  stiffness: 360,
  damping: 34,
  mass: 0.9,
};

export const VARIANTES_CONTAINER = {
  oculto: { opacity: 0 },
  visivel: {
    opacity: 1,
    transition: {
      delayChildren: 0.06,
      staggerChildren: 0.045,
    },
  },
};

export const VARIANTE_BLOCO = {
  oculto: { opacity: 0, y: 14, filter: "blur(6px)" },
  visivel: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.55, ease: CURVA_APPLE },
  },
};
