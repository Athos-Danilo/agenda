import { create } from "zustand";

import { obterDataHojeIso } from "../biblioteca/datas";
import type { PreferenciasUsuario } from "../tipos/dominio";

interface EstadoInterface {
  dataSelecionada: string;
  calendarioOculto: boolean;
  subtarefasExpandidas: boolean;
  buscaAgenda: string;
  criacaoRapidaAberta: boolean;
  definirDataSelecionada: (dataIso: string) => void;
  alternarCalendario: () => void;
  definirCalendarioOculto: (oculto: boolean) => void;
  alternarSubtarefasExpandidas: () => void;
  definirBuscaAgenda: (texto: string) => void;
  definirCriacaoRapidaAberta: (aberta: boolean) => void;
  aplicarPreferenciasIniciais: (prefs: PreferenciasUsuario) => void;
}

export const usarInterface = create<EstadoInterface>((set) => ({
  dataSelecionada: obterDataHojeIso(),
  calendarioOculto: false,
  subtarefasExpandidas: true,
  buscaAgenda: "",
  criacaoRapidaAberta: false,

  definirDataSelecionada: (dataIso) => set({ dataSelecionada: dataIso }),
  alternarCalendario: () =>
    set((estado) => ({ calendarioOculto: !estado.calendarioOculto })),
  definirCalendarioOculto: (oculto) => set({ calendarioOculto: oculto }),
  alternarSubtarefasExpandidas: () =>
    set((estado) => ({ subtarefasExpandidas: !estado.subtarefasExpandidas })),
  definirBuscaAgenda: (texto) => set({ buscaAgenda: texto }),
  definirCriacaoRapidaAberta: (aberta) => set({ criacaoRapidaAberta: aberta }),
  aplicarPreferenciasIniciais: (prefs) =>
    set({
      calendarioOculto: prefs.ocultar_calendario,
      subtarefasExpandidas: prefs.expandir_subtarefas,
    }),
}));
