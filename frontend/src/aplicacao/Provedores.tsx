import { Component, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import { Toaster } from "sonner";

import { usarTelaMobile } from "../componentes/ui/GavetaResponsiva";

export const clienteQuery = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 20_000,
    },
  },
});

interface EstadoLimiteErro {
  temErro: boolean;
}

class LimiteErro extends Component<{ children: ReactNode }, EstadoLimiteErro> {
  state: EstadoLimiteErro = { temErro: false };

  static getDerivedStateFromError(): EstadoLimiteErro {
    return { temErro: true };
  }

  render() {
    if (this.state.temErro) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--w-96)] px-6 text-center">
          <h1 className="font-outfit fw-600 m-0 mb-2 text-[1.35rem] text-[var(--text-strong)]">
            Algo saiu do esperado na exibição
          </h1>
          <p className="font-agrave m-0 mb-5 max-w-[420px] text-[0.94rem] text-[var(--text-muted)]">
            Recarregue a página para restaurar sua agenda normalmente.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="pill-btn pill-btn-primary"
          >
            Recarregar aplicativo
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export function Provedores({ children }: { children: ReactNode }) {
  const ehMobile = usarTelaMobile();

  return (
    <LimiteErro>
      <QueryClientProvider client={clienteQuery}>
        <MotionConfig reducedMotion="user">
          {children}
          <Toaster
            position={ehMobile ? "top-center" : "bottom-right"}
            richColors={false}
            closeButton
            visibleToasts={4}
          />
        </MotionConfig>
      </QueryClientProvider>
    </LimiteErro>
  );
}
