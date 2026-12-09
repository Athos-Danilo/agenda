import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useNavigate } from "react-router";

import { apiAuth } from "../../biblioteca/api";
import { usarSessao } from "../../estados/usarSessao";
import { AvatarUsuario } from "../ui/AvatarUsuario";
import { GavetaResponsiva } from "../ui/GavetaResponsiva";
import { BarraLateral } from "./BarraLateral";
import { CabecalhoMobile } from "./CabecalhoMobile";
import { NavegacaoMobile } from "./NavegacaoMobile";

export function ChipContaUsuario({ aoClicar }: { aoClicar: () => void }) {
  const { usuario } = usarSessao();

  return (
    <button
      type="button"
      onClick={aoClicar}
      className="hidden md:inline-flex items-center gap-2 rounded-full border border-[var(--g-84)] bg-[var(--w-94)] py-1 pr-3 pl-1.5 transition-colors hover:border-[var(--accent-tint)] hover:bg-[var(--g-88)]"
    >
      <AvatarUsuario
        nome={usuario?.nome ?? "Usuário"}
        iniciais={usuario?.iniciais ?? "US"}
        urlAvatar={usuario?.url_avatar}
        tema={usuario?.tema_avatar}
        tamanho="pp"
      />
      <span className="font-outfit fw-500 max-w-[140px] truncate text-[0.83rem] text-[var(--text-strong)]">
        {usuario?.nome ?? "Minha Conta"}
      </span>
      <ChevronDown size={14} className="text-[var(--text-subtle)]" />
    </button>
  );
}

interface MolduraAppProps {
  children: React.ReactNode;
  tresColunas?: boolean;
  colunaCentralOculta?: boolean;
  etiquetaMobile?: string;
  cabecalhoEsquerdaMobile?: React.ReactNode;
  cabecalhoDireitaMobile?: React.ReactNode;
  faixaSuperiorMobile?: React.ReactNode;
  aoClicarMaisMobile?: () => void;
  gavetaContaAberta?: boolean;
  aoDefinirGavetaConta?: (aberta: boolean) => void;
}

export function MolduraApp({
  children,
  tresColunas = false,
  colunaCentralOculta = false,
  etiquetaMobile,
  cabecalhoEsquerdaMobile,
  cabecalhoDireitaMobile,
  faixaSuperiorMobile,
  aoClicarMaisMobile,
  gavetaContaAberta,
  aoDefinirGavetaConta,
}: MolduraAppProps) {
  const navigate = useNavigate();
  const { usuario, tokenRefresh, encerrarSessaoLocal } = usarSessao();

  const [ajudaAberta, setAjudaAberta] = useState(false);
  const [contaInternaAberta, setContaInternaAberta] = useState(false);

  const contaAberta = gavetaContaAberta ?? contaInternaAberta;
  const definirContaAberta = aoDefinirGavetaConta ?? setContaInternaAberta;

  useEffect(() => {
    document.body.classList.add("no-app-logado");
    document.body.classList.remove("no-publico");
    return () => {
      document.body.classList.remove("no-app-logado");
    };
  }, []);

  async function tratarTrocarConta() {
    try {
      await apiAuth.sair(tokenRefresh);
    } catch {
      // mesmo offline, limpa a sessao local para retornar ao login
    }
    encerrarSessaoLocal();
    navigate("/login");
  }

  const classesShell = [
    "app-shell",
    tresColunas ? "com-tres-colunas" : "",
    colunaCentralOculta ? "painel-central-oculto" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <CabecalhoMobile
        etiquetaPagina={etiquetaMobile}
        conteudoEsquerdaExtra={cabecalhoEsquerdaMobile}
        conteudoDireitaExtra={cabecalhoDireitaMobile}
        aoClicarAvatar={() => definirContaAberta(true)}
      />

      {faixaSuperiorMobile}

      <div className="workspace-outer">
        <div className={classesShell}>
          <BarraLateral
            aoAbrirAjuda={() => setAjudaAberta(true)}
            aoTrocarConta={() => void tratarTrocarConta()}
          />
          {children}
        </div>
      </div>

      <NavegacaoMobile
        aoClicarMais={aoClicarMaisMobile}
        aoClicarConta={() => definirContaAberta(true)}
      />

      {/* Gaveta de Conta rapida */}
      <GavetaResponsiva
        aberto={contaAberta}
        aoFechar={() => definirContaAberta(false)}
        kicker="MINHA CONTA"
        titulo={usuario?.nome ?? "Minha Conta"}
        descricao={usuario?.email ?? ""}
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3 rounded-[16px] border border-[var(--g-80)] bg-[var(--w-94)] p-3.5">
            <AvatarUsuario
              nome={usuario?.nome ?? "Usuário"}
              iniciais={usuario?.iniciais ?? "US"}
              urlAvatar={usuario?.url_avatar}
              tema={usuario?.tema_avatar}
              tamanho="md"
            />
            <div className="min-w-0 flex-1">
              <strong className="font-outfit fw-600 block truncate text-[0.95rem] text-[var(--text-strong)]">
                {usuario?.nome}
              </strong>
              <span className="font-agrave block truncate text-[0.82rem] text-[var(--text-muted)]">
                {usuario?.foco || "Agenda pessoal"}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              definirContaAberta(false);
              navigate("/perfil");
            }}
            className="pill-btn pill-btn-primary pill-btn-full"
          >
            Configurações de Perfil
          </button>

          <button
            type="button"
            onClick={() => {
              definirContaAberta(false);
              void tratarTrocarConta();
            }}
            className="pill-btn pill-btn-outline pill-btn-full"
          >
            Sair / Trocar de conta
          </button>
        </div>
      </GavetaResponsiva>

      {/* Gaveta de Ajuda */}
      <GavetaResponsiva
        aberto={ajudaAberta}
        aoFechar={() => setAjudaAberta(false)}
        kicker="GUIA RÁPIDO · TAREFAS"
        titulo="Como usar sua agenda"
        descricao="Dicas rápidas para navegar, organizar entregas e compor tarefas em árvore."
      >
        <div className="flex flex-col gap-2.5 font-agrave text-[0.9rem] text-[var(--text-body)]">
          <p className="m-0">
            <strong className="font-outfit text-[var(--text-strong)]">Agenda e Gestão:</strong> use a busca da <em>Agenda</em> para filtrar as tarefas do dia selecionado ou acesse <em>Gestão de Tarefas</em> para pesquisar em todas as datas.
          </p>
          <p className="m-0">
            <strong className="font-outfit text-[var(--text-strong)]">Subtarefas:</strong> adicione etapas pela criação rápida ou pelo cadastro completo na <em>Agenda</em>. O progresso recalcula automaticamente de 0% a 100%.
          </p>
          <p className="m-0">
            <strong className="font-outfit text-[var(--text-strong)]">O dia todo:</strong> tarefas sem horário fixo ficam empilhadas automaticamente no topo da agenda do dia.
          </p>
          <button
            type="button"
            onClick={() => setAjudaAberta(false)}
            className="pill-btn pill-btn-primary pill-btn-full mt-2"
          >
            Entendi
          </button>
        </div>
      </GavetaResponsiva>
    </>
  );
}
