import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Drawer } from "vaul";

import { CURVA_APPLE } from "../../biblioteca/animacoes";

export function usarTelaMobile(): boolean {
  const [ehMobile, setEhMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth <= 840 : false
  );

  useEffect(() => {
    const atualizar = () => setEhMobile(window.innerWidth <= 840);
    window.addEventListener("resize", atualizar);
    return () => window.removeEventListener("resize", atualizar);
  }, []);

  return ehMobile;
}

interface PropriedadesGaveta {
  aberto: boolean;
  aoFechar: () => void;
  kicker?: string;
  titulo: string;
  descricao?: string;
  children: React.ReactNode;
  larguraMaxPx?: number;
}

export function GavetaResponsiva({
  aberto,
  aoFechar,
  kicker,
  titulo,
  descricao,
  children,
  larguraMaxPx = 460,
}: PropriedadesGaveta) {
  const ehMobile = usarTelaMobile();

  useEffect(() => {
    if (!aberto || ehMobile) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") aoFechar();
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [aberto, ehMobile, aoFechar]);

  if (ehMobile) {
    return (
      <Drawer.Root open={aberto} onOpenChange={(novo) => !novo && aoFechar()}>
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 z-[80] bg-[rgba(92,92,104,0.28)] backdrop-blur-[6px]" />
          <Drawer.Content
            className="fixed inset-x-0 bottom-0 z-[85] max-h-[90dvh] overflow-y-auto rounded-t-[28px] border border-[var(--g-75)] px-5 pt-3 pb-[calc(24px+env(safe-area-inset-bottom))] shadow-[var(--shadow-lg)] outline-none"
            style={{
              background: "linear-gradient(180deg, var(--w-100) 0%, var(--w-96) 100%)",
            }}
          >
            <div
              className="mx-auto mb-3.5 h-1 w-10 rounded-full bg-[var(--g-75)]"
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={aoFechar}
              aria-label="Fechar janela"
              className="absolute top-3.5 right-4 grid h-8 w-8 place-items-center rounded-full bg-[var(--w-91)] text-[var(--text-strong)]"
            >
              <X size={15} />
            </button>
            {kicker ? (
              <span className="font-bogle mb-1.5 inline-block text-[0.76rem] tracking-[0.12em] text-[var(--accent)]">
                {kicker}
              </span>
            ) : null}
            <Drawer.Title className="font-outfit fw-600 m-0 mb-1.5 text-[1.28rem] text-[var(--text-strong)]">
              {titulo}
            </Drawer.Title>
            {descricao ? (
              <Drawer.Description className="font-agrave m-0 mb-4 text-[0.9rem] leading-[1.55] text-[var(--text-muted)]">
                {descricao}
              </Drawer.Description>
            ) : (
              <Drawer.Description className="sr-only">{titulo}</Drawer.Description>
            )}
            {children}
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    );
  }

  return (
    <AnimatePresence>
      {aberto ? (
        <motion.div
          className="fixed inset-0 z-[80] grid place-items-center bg-[rgba(92,92,104,0.26)] p-5 backdrop-blur-[8px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: CURVA_APPLE }}
          onClick={(e) => {
            if (e.target === e.currentTarget) aoFechar();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={titulo}
            className="relative max-h-[88dvh] w-full overflow-y-auto rounded-[28px] border border-[var(--g-75)] p-6 shadow-[var(--shadow-lg)]"
            style={{
              maxWidth: `${larguraMaxPx}px`,
              background: "linear-gradient(180deg, var(--w-100) 0%, var(--w-96) 100%)",
            }}
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.24, ease: CURVA_APPLE }}
          >
            <button
              type="button"
              onClick={aoFechar}
              aria-label="Fechar janela"
              className="absolute top-4 right-4 grid h-8 w-8 place-items-center rounded-full bg-[var(--w-91)] text-[var(--text-strong)] transition-colors hover:bg-[var(--g-84)]"
            >
              <X size={15} />
            </button>
            {kicker ? (
              <span className="font-bogle mb-1.5 inline-block text-[0.76rem] tracking-[0.12em] text-[var(--accent)]">
                {kicker}
              </span>
            ) : null}
            <h2 className="font-outfit fw-600 m-0 mb-1.5 pr-8 text-[1.32rem] text-[var(--text-strong)]">
              {titulo}
            </h2>
            {descricao ? (
              <p className="font-agrave m-0 mb-4 text-[0.92rem] leading-[1.55] text-[var(--text-muted)]">
                {descricao}
              </p>
            ) : null}
            {children}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
