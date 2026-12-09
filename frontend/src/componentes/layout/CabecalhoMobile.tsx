import { Link } from "react-router";

import { usarSessao } from "../../estados/usarSessao";
import { AvatarUsuario } from "../ui/AvatarUsuario";
import { IconeLogoTarefas } from "../ui/MarcaTarefas";

interface CabecalhoMobileProps {
  etiquetaPagina?: string;
  conteudoEsquerdaExtra?: React.ReactNode;
  conteudoDireitaExtra?: React.ReactNode;
  aoClicarAvatar?: () => void;
}

export function CabecalhoMobile({
  etiquetaPagina,
  conteudoEsquerdaExtra,
  conteudoDireitaExtra,
  aoClicarAvatar,
}: CabecalhoMobileProps) {
  const { usuario } = usarSessao();

  return (
    <header className="mobile-app-header">
      <div className="flex items-center gap-2.5 min-w-0">
        <Link to="/agenda" className="inline-flex items-center gap-1.5" aria-label="Tarefas">
          <span className="grid h-[30px] w-[30px] place-items-center rounded-[9px] border border-[var(--g-80)] bg-[var(--w-100)] text-[var(--text-strong)]">
            <IconeLogoTarefas tamanho={17} />
          </span>
          <span className="font-bogle text-[1.05rem] leading-none text-[var(--text-strong)]">
            TAREFAS
          </span>
        </Link>
        {etiquetaPagina ? (
          <span className="font-outfit fw-600 rounded-full border border-[var(--g-84)] bg-[var(--w-94)] px-2.5 py-1 text-[0.72rem] text-[var(--text-muted)]">
            {etiquetaPagina}
          </span>
        ) : null}
        {conteudoEsquerdaExtra}
      </div>

      <div className="flex items-center gap-2">
        {conteudoDireitaExtra}

        <button
          type="button"
          onClick={aoClicarAvatar}
          aria-label="Conta conectada"
          className="rounded-full p-0"
        >
          <AvatarUsuario
            nome={usuario?.nome ?? "Usuário"}
            iniciais={usuario?.iniciais ?? "US"}
            urlAvatar={usuario?.url_avatar}
            tema={usuario?.tema_avatar}
            tamanho="pp"
          />
        </button>
      </div>
    </header>
  );
}
