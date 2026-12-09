import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";

import { usarSessao } from "../estados/usarSessao";
import { TelaBoasVindas } from "../telas/publico/TelaBoasVindas";
import { TelaCadastro } from "../telas/publico/TelaCadastro";
import { TelaLogin } from "../telas/publico/TelaLogin";
import { MonitorAlertas } from "./MonitorAlertas";

const TelaAgenda = lazy(() =>
  import("../telas/agenda/TelaAgenda").then((m) => ({ default: m.TelaAgenda }))
);
const TelaGestaoTarefas = lazy(() =>
  import("../telas/gestao/TelaGestaoTarefas").then((m) => ({ default: m.TelaGestaoTarefas }))
);
const TelaEditorTarefa = lazy(() =>
  import("../telas/editor/TelaEditorTarefa").then((m) => ({ default: m.TelaEditorTarefa }))
);
const TelaConfiguracoesPerfil = lazy(() =>
  import("../telas/perfil/TelaConfiguracoesPerfil").then((m) => ({
    default: m.TelaConfiguracoesPerfil,
  }))
);

function CarregandoTela() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--w-94)] p-6">
      <div className="w-full max-w-[420px] rounded-[22px] border border-[var(--g-80)] bg-[var(--w-100)] p-6 shadow-[var(--shadow-sm)]">
        <div className="skeleton-bloco mb-3 h-5 w-40" />
        <div className="skeleton-bloco h-24 w-full" />
      </div>
    </div>
  );
}

function RotaProtegida({ children }: { children: React.ReactNode }) {
  const { usuario, tokenAcesso } = usarSessao();

  if (!tokenAcesso || !usuario) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export function Roteador() {
  return (
    <BrowserRouter>
      <MonitorAlertas />
      <Suspense fallback={<CarregandoTela />}>
        <Routes>
        <Route path="/" element={<TelaBoasVindas />} />
        <Route path="/login" element={<TelaLogin />} />
        <Route path="/cadastro" element={<TelaCadastro />} />

        <Route
          path="/agenda"
          element={
            <RotaProtegida>
              <TelaAgenda />
            </RotaProtegida>
          }
        />
        <Route
          path="/tarefas"
          element={
            <RotaProtegida>
              <TelaGestaoTarefas />
            </RotaProtegida>
          }
        />
        <Route
          path="/tarefas/nova"
          element={
            <RotaProtegida>
              <TelaEditorTarefa />
            </RotaProtegida>
          }
        />
        <Route
          path="/tarefas/:id/editar"
          element={
            <RotaProtegida>
              <TelaEditorTarefa />
            </RotaProtegida>
          }
        />
        <Route
          path="/perfil"
          element={
            <RotaProtegida>
              <TelaConfiguracoesPerfil />
            </RotaProtegida>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
