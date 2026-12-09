import { useEffect, useState } from "react";
import { AnimatePresence, motion, useSpring, useTransform } from "motion/react";

import { CURVA_APPLE, VARIANTE_BLOCO, VARIANTES_CONTAINER } from "../../biblioteca/animacoes";

export interface SegmentoTexto {
  texto: string;
  className?: string;
}

export function TextoDividido({
  segmentos,
  className = "",
}: {
  segmentos: SegmentoTexto[];
  className?: string;
}) {
  return (
    <motion.span
      className={className}
      variants={VARIANTES_CONTAINER}
      initial="oculto"
      animate="visivel"
    >
      {segmentos.map((seg, indice) => (
        <motion.span
          key={`${indice}-${seg.texto}`}
          variants={VARIANTE_BLOCO}
          className={`inline-block ${seg.className ?? ""}`}
        >
          {seg.texto}
        </motion.span>
      ))}
    </motion.span>
  );
}

export function NumeroAnimado({
  valor,
  sufixo = "",
  className = "",
}: {
  valor: number;
  sufixo?: string;
  className?: string;
}) {
  const mola = useSpring(valor, { stiffness: 180, damping: 24, mass: 0.6 });
  const arredondado = useTransform(mola, (atual) => Math.round(atual));
  const [exibido, setExibido] = useState(valor);

  useEffect(() => {
    mola.set(valor);
  }, [mola, valor]);

  useEffect(() => {
    const cancelar = arredondado.on("change", (v) => setExibido(v));
    return () => cancelar();
  }, [arredondado]);

  return (
    <span className={className}>
      {exibido}
      {sufixo}
    </span>
  );
}

export function TextoComTransicao({
  chave,
  children,
  className = "",
}: {
  chave: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={chave}
        className={`inline-block ${className}`}
        initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        exit={{ opacity: 0, y: -6, filter: "blur(3px)" }}
        transition={{ duration: 0.24, ease: CURVA_APPLE }}
      >
        {children}
      </motion.span>
    </AnimatePresence>
  );
}
