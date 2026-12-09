import { create } from "zustand";

import type {
  ContaRecente,
  PreferenciasUsuario,
  RespostaAutenticacao,
  UsuarioResumo,
} from "../tipos/dominio";

const CHAVE_SESSAO = "tarefas_sessao_v1";
const CHAVE_CONTAS = "tarefas_contas_recentes_v1";

const CONTAS_PADRAO: ContaRecente[] = [];

export const PREFERENCIAS_PADRAO: PreferenciasUsuario = {
  notificar_lembretes: true,
  modo_nao_perturbe: false,
  antecedencia_minutos: 15,
  som_notificacao: "suave",
  tela_inicial: "Agenda por Horários",
  inicio_semana: "segunda",
  duracao_padrao: "1h",
  ocultar_calendario: false,
  expandir_subtarefas: true,
};

interface DadosSessaoPersistida {
  tokenAcesso: string;
  tokenRefresh: string;
  manterConectado: boolean;
  usuario: UsuarioResumo;
  preferencias: PreferenciasUsuario;
}

interface EstadoSessao {
  tokenAcesso: string | null;
  tokenRefresh: string | null;
  manterConectado: boolean;
  usuario: UsuarioResumo | null;
  preferencias: PreferenciasUsuario;
  contasRecentes: ContaRecente[];
  definirSessao: (resposta: RespostaAutenticacao, manterConectado: boolean) => void;
  atualizarTokenAcesso: (novoToken: string) => void;
  atualizarUsuario: (usuario: UsuarioResumo) => void;
  atualizarPreferencias: (preferencias: PreferenciasUsuario) => void;
  registrarContaRecente: (conta: ContaRecente) => void;
  encerrarSessaoLocal: () => void;
}

function lerJsonSeguro<T>(storage: Storage | undefined, chave: string): T | null {
  if (!storage) return null;
  try {
    const bruto = storage.getItem(chave);
    if (!bruto) return null;
    return JSON.parse(bruto) as T;
  } catch {
    return null;
  }
}

function carregarSessaoInicial(): DadosSessaoPersistida | null {
  if (typeof window === "undefined") return null;
  const doLocal = lerJsonSeguro<DadosSessaoPersistida>(window.localStorage, CHAVE_SESSAO);
  if (doLocal?.tokenAcesso && doLocal.usuario) return doLocal;
  const daSessao = lerJsonSeguro<DadosSessaoPersistida>(window.sessionStorage, CHAVE_SESSAO);
  if (daSessao?.tokenAcesso && daSessao.usuario) return daSessao;
  return null;
}

function carregarContasRecentes(): ContaRecente[] {
  if (typeof window === "undefined") return CONTAS_PADRAO;
  const salvas = lerJsonSeguro<ContaRecente[]>(window.localStorage, CHAVE_CONTAS);
  if (Array.isArray(salvas) && salvas.length > 0) return salvas;
  return CONTAS_PADRAO;
}

function gravarSessaoStorage(dados: DadosSessaoPersistida | null, manterConectado: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(CHAVE_SESSAO);
    window.sessionStorage.removeItem(CHAVE_SESSAO);
    if (!dados) return;
    const alvo = manterConectado ? window.localStorage : window.sessionStorage;
    alvo.setItem(CHAVE_SESSAO, JSON.stringify(dados));
  } catch {
    // evita falha se o navegador bloquear armazenamento local
  }
}

function atualizarListaContas(listaAtual: ContaRecente[], nova: ContaRecente): ContaRecente[] {
  const filtrada = listaAtual.filter(
    (item) => item.email.toLowerCase() !== nova.email.toLowerCase()
  );
  const proxima = [nova, ...filtrada].slice(0, 4);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(CHAVE_CONTAS, JSON.stringify(proxima));
    } catch {
      // ignora erro de cota
    }
  }
  return proxima;
}

const sessaoInicial = carregarSessaoInicial();

export function obterRotaInicialPorPreferencia(telaInicial: string): string {
  if (telaInicial === "Lista Geral") {
    return "/tarefas";
  }
  return "/agenda";
}

export const usarSessao = create<EstadoSessao>((set, get) => ({
  tokenAcesso: sessaoInicial?.tokenAcesso ?? null,
  tokenRefresh: sessaoInicial?.tokenRefresh ?? null,
  manterConectado: sessaoInicial?.manterConectado ?? true,
  usuario: sessaoInicial?.usuario ?? null,
  preferencias: sessaoInicial?.preferencias ?? PREFERENCIAS_PADRAO,
  contasRecentes: carregarContasRecentes(),

  definirSessao: (resposta, manterConectado) => {
    const dados: DadosSessaoPersistida = {
      tokenAcesso: resposta.token_acesso,
      tokenRefresh: resposta.token_refresh,
      manterConectado,
      usuario: resposta.usuario,
      preferencias: resposta.preferencias,
    };
    gravarSessaoStorage(dados, manterConectado);
    const contasAtualizadas = atualizarListaContas(get().contasRecentes, {
      nome: resposta.usuario.nome,
      email: resposta.usuario.email,
      iniciais: resposta.usuario.iniciais,
    });
    set({
      ...dados,
      contasRecentes: contasAtualizadas,
    });
  },

  atualizarTokenAcesso: (novoToken) => {
    const estado = get();
    if (!estado.usuario || !estado.tokenRefresh) return;
    const dados: DadosSessaoPersistida = {
      tokenAcesso: novoToken,
      tokenRefresh: estado.tokenRefresh,
      manterConectado: estado.manterConectado,
      usuario: estado.usuario,
      preferencias: estado.preferencias,
    };
    gravarSessaoStorage(dados, estado.manterConectado);
    set({ tokenAcesso: novoToken });
  },

  atualizarUsuario: (usuario) => {
    const estado = get();
    if (estado.tokenAcesso && estado.tokenRefresh) {
      gravarSessaoStorage(
        {
          tokenAcesso: estado.tokenAcesso,
          tokenRefresh: estado.tokenRefresh,
          manterConectado: estado.manterConectado,
          usuario,
          preferencias: estado.preferencias,
        },
        estado.manterConectado
      );
    }
    set({
      usuario,
      contasRecentes: atualizarListaContas(estado.contasRecentes, {
        nome: usuario.nome,
        email: usuario.email,
        iniciais: usuario.iniciais,
      }),
    });
  },

  atualizarPreferencias: (preferencias) => {
    const estado = get();
    if (estado.tokenAcesso && estado.tokenRefresh && estado.usuario) {
      gravarSessaoStorage(
        {
          tokenAcesso: estado.tokenAcesso,
          tokenRefresh: estado.tokenRefresh,
          manterConectado: estado.manterConectado,
          usuario: estado.usuario,
          preferencias,
        },
        estado.manterConectado
      );
    }
    set({ preferencias });
  },

  registrarContaRecente: (conta) => {
    set((estado) => ({
      contasRecentes: atualizarListaContas(estado.contasRecentes, conta),
    }));
  },

  encerrarSessaoLocal: () => {
    gravarSessaoStorage(null, true);
    set({
      tokenAcesso: null,
      tokenRefresh: null,
      usuario: null,
      preferencias: PREFERENCIAS_PADRAO,
    });
  },
}));
