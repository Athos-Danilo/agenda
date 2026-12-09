import { usarSessao } from "../estados/usarSessao";
import type {
  AgendaDia,
  GestaoTarefas,
  MarcadorCalendario,
  PerfilCompleto,
  PreferenciasUsuario,
  RespostaAutenticacao,
  RespostaPerguntaSecreta,
  Tarefa,
  TarefaEntrada,
  TemaAvatar,
  UsuarioResumo,
} from "../tipos/dominio";

const URL_BASE_API = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export class ErroApi extends Error {
  status: number;

  constructor(mensagem: string, status: number) {
    super(mensagem);
    this.name = "ErroApi";
    this.status = status;
  }
}

export function resolverUrlAvatar(urlAvatar: string): string {
  if (!urlAvatar) return "";
  if (urlAvatar.startsWith("http://") || urlAvatar.startsWith("https://")) {
    return urlAvatar;
  }
  if (!URL_BASE_API) return urlAvatar;
  return `${URL_BASE_API}${urlAvatar.startsWith("/") ? "" : "/"}${urlAvatar}`;
}

async function extrairMensagemErro(resposta: Response): Promise<string> {
  try {
    const corpo = (await resposta.json()) as {
      detalhe?: string;
      detail?: string | Array<{ msg?: string }>;
    };
    if (corpo.detalhe) return corpo.detalhe;
    if (typeof corpo.detail === "string") return corpo.detail;
    if (Array.isArray(corpo.detail) && corpo.detail[0]?.msg) {
      return corpo.detail[0].msg;
    }
  } catch {
    // corpo nao era JSON valido
  }
  return `Erro na comunicação com o servidor (HTTP ${resposta.status}).`;
}

let promessaRefreshAtivo: Promise<string | null> | null = null;

async function tentarRenovarTokenAcesso(): Promise<string | null> {
  if (promessaRefreshAtivo) return promessaRefreshAtivo;

  const { tokenRefresh, atualizarTokenAcesso, encerrarSessaoLocal } = usarSessao.getState();
  if (!tokenRefresh) return null;

  promessaRefreshAtivo = (async () => {
    try {
      const resposta = await fetch(`${URL_BASE_API}/api/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token_refresh: tokenRefresh }),
      });
      if (!resposta.ok) {
        encerrarSessaoLocal();
        return null;
      }
      const dados = (await resposta.json()) as { token_acesso: string };
      atualizarTokenAcesso(dados.token_acesso);
      return dados.token_acesso;
    } catch {
      return null;
    } finally {
      promessaRefreshAtivo = null;
    }
  })();

  return promessaRefreshAtivo;
}

interface OpcoesRequisicao {
  metodo?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  corpo?: unknown;
  formData?: FormData;
  autenticado?: boolean;
  tentarRefresh?: boolean;
}

async function requisitar<T>(
  caminho: string,
  opcoes: OpcoesRequisicao = {}
): Promise<T> {
  const {
    metodo = "GET",
    corpo,
    formData,
    autenticado = true,
    tentarRefresh = true,
  } = opcoes;

  const cabecalhos: Record<string, string> = {};
  if (!formData && corpo !== undefined) {
    cabecalhos["Content-Type"] = "application/json";
  }

  const tokenAtual = usarSessao.getState().tokenAcesso;
  if (autenticado && tokenAtual) {
    cabecalhos.Authorization = `Bearer ${tokenAtual}`;
  }

  let resposta: Response;
  try {
    resposta = await fetch(`${URL_BASE_API}${caminho}`, {
      method: metodo,
      headers: cabecalhos,
      body: formData ?? (corpo !== undefined ? JSON.stringify(corpo) : undefined),
    });
  } catch {
    throw new ErroApi(
      "Não foi possível conectar ao servidor backend. Verifique se a API está em execução.",
      0
    );
  }

  if (resposta.status === 401 && autenticado && tentarRefresh) {
    const novoToken = await tentarRenovarTokenAcesso();
    if (novoToken) {
      return requisitar<T>(caminho, { ...opcoes, tentarRefresh: false });
    }
  }

  if (!resposta.ok) {
    const mensagem = await extrairMensagemErro(resposta);
    throw new ErroApi(mensagem, resposta.status);
  }

  if (resposta.status === 204) {
    return undefined as T;
  }

  return (await resposta.json()) as T;
}

export const apiAuth = {
  cadastrar: (dados: {
    nome: string;
    email: string;
    senha: string;
    pergunta_secreta: string;
    resposta_secreta: string;
    foco: string;
    tela_inicial: string;
    aceitou_termos: boolean;
    manter_conectado: boolean;
  }) =>
    requisitar<RespostaAutenticacao>("/api/auth/register", {
      metodo: "POST",
      corpo: dados,
      autenticado: false,
    }),

  entrar: (dados: {
    email: string;
    senha: string;
    manter_conectado: boolean;
  }) =>
    requisitar<RespostaAutenticacao>("/api/auth/login", {
      metodo: "POST",
      corpo: dados,
      autenticado: false,
    }),

  buscarPerguntaSecreta: (email: string) =>
    requisitar<RespostaPerguntaSecreta>("/api/auth/forgot-password/question", {
      metodo: "POST",
      corpo: { email },
      autenticado: false,
    }),

  redefinirSenhaPorPergunta: (dados: {
    email: string;
    resposta_secreta: string;
    nova_senha: string;
  }) =>
    requisitar<{ mensagem: string }>("/api/auth/forgot-password/reset", {
      metodo: "POST",
      corpo: dados,
      autenticado: false,
    }),

  sair: (tokenRefresh: string | null) =>
    requisitar<{ mensagem: string }>("/api/auth/logout", {
      metodo: "POST",
      corpo: { token_refresh: tokenRefresh },
    }),
};

export const apiAgenda = {
  obterDia: (data: string, busca: string = "") => {
    const params = new URLSearchParams({ data, busca });
    return requisitar<AgendaDia>(`/api/agenda/dia?${params.toString()}`);
  },

  obterCalendario: (ano: number, mes: number) =>
    requisitar<Record<string, MarcadorCalendario>>(
      `/api/agenda/calendario?ano=${ano}&mes=${mes}`
    ),
};

export const apiTarefas = {
  listarGestao: (filtros: {
    kpi?: string;
    status?: string;
    somente_compostas?: boolean;
    busca?: string;
    ordenacao?: string;
  }) => {
    const params = new URLSearchParams({
      kpi: filtros.kpi ?? "all",
      status: filtros.status ?? "all",
      somente_compostas: String(Boolean(filtros.somente_compostas)),
      busca: filtros.busca ?? "",
      ordenacao: filtros.ordenacao ?? "date",
    });
    return requisitar<GestaoTarefas>(`/api/tasks/manage?${params.toString()}`);
  },

  buscarPorId: (tarefaId: string) =>
    requisitar<Tarefa>(`/api/tasks/${tarefaId}`),

  criar: (dados: TarefaEntrada) =>
    requisitar<Tarefa>("/api/tasks", { metodo: "POST", corpo: dados }),

  editar: (tarefaId: string, dados: TarefaEntrada) =>
    requisitar<Tarefa>(`/api/tasks/${tarefaId}`, { metodo: "PUT", corpo: dados }),

  alternarConclusao: (tarefaId: string) =>
    requisitar<Tarefa>(`/api/tasks/${tarefaId}/toggle`, { metodo: "PATCH" }),

  excluir: (tarefaId: string) =>
    requisitar<void>(`/api/tasks/${tarefaId}`, { metodo: "DELETE" }),

  atualizarSubtarefa: (
    tarefaId: string,
    subtarefaId: string,
    dados: { concluida?: boolean }
  ) =>
    requisitar<Tarefa>(`/api/tasks/${tarefaId}/subtasks/${subtarefaId}`, {
      metodo: "PATCH",
      corpo: dados,
    }),
};

export const apiPerfil = {
  obter: () => requisitar<PerfilCompleto>("/api/profile"),

  atualizarPerfil: (dados: {
    nome: string;
    email?: string;
    foco: string;
    bio: string;
    tema_avatar: TemaAvatar;
    fuso_horario?: string;
  }) =>
    requisitar<UsuarioResumo>("/api/profile", {
      metodo: "PATCH",
      corpo: dados,
    }),

  alterarSenha: (dados: { senha_atual: string; nova_senha: string }) =>
    requisitar<{ mensagem: string }>("/api/profile/password", {
      metodo: "PATCH",
      corpo: dados,
    }),

  alterarPerguntaSecreta: (dados: {
    senha_atual: string;
    pergunta_secreta: string;
    resposta_secreta: string;
  }) =>
    requisitar<UsuarioResumo>("/api/profile/security-question", {
      metodo: "PATCH",
      corpo: dados,
    }),

  enviarAvatar: (arquivo: File) => {
    const formData = new FormData();
    formData.append("arquivo", arquivo);
    return requisitar<{ url_avatar: string }>("/api/profile/avatar", {
      metodo: "POST",
      formData,
    });
  },

  removerAvatar: () =>
    requisitar<{ mensagem: string }>("/api/profile/avatar", {
      metodo: "DELETE",
    }),

  atualizarPreferencias: (preferencias: PreferenciasUsuario) =>
    requisitar<PreferenciasUsuario>("/api/preferences", {
      metodo: "PATCH",
      corpo: preferencias,
    }),

  exportarBackupJson: async () => {
    const tokenAtual = usarSessao.getState().tokenAcesso;
    const resposta = await fetch(`${URL_BASE_API}/api/account/export`, {
      headers: tokenAtual ? { Authorization: `Bearer ${tokenAtual}` } : {},
    });
    if (!resposta.ok) {
      throw new ErroApi(await extrairMensagemErro(resposta), resposta.status);
    }
    return resposta.blob();
  },

  apagarConta: (confirmacao: string) =>
    requisitar<{ mensagem: string }>("/api/account", {
      metodo: "DELETE",
      corpo: { confirmacao },
    }),
};
