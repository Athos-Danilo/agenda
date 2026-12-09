import { useEffect } from "react";
import { Grid2X2, HelpCircle, Home, LogIn, UserPlus } from "lucide-react";
import { Link, useLocation } from "react-router";

export function FundoAtmosfericoPublico() {
  useEffect(() => {
    document.body.classList.add("no-publico");
    document.body.classList.remove("no-app-logado");
    return () => {
      document.body.classList.remove("no-publico");
    };
  }, []);

  return (
    <div className="fundo-atmosferico" aria-hidden="true">
      <div className="orb-atmosferica-topo" />
      <div className="orb-atmosferica-lateral" />
      <div className="grade-atmosferica" />
    </div>
  );
}

export function NavegacaoPublicaMobile({
  aoClicarAjuda,
}: {
  aoClicarAjuda?: () => void;
}) {
  const local = useLocation();
  const emBoasVindas = local.pathname === "/";
  const emLogin = local.pathname === "/login";
  const emCadastro = local.pathname === "/cadastro";

  return (
    <nav className="mobile-bottom-nav nav-4" aria-label="Navegação inferior mobile">
      <Link
        to={emBoasVindas ? "/#boas-vindas" : "/"}
        className={`flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-[18px] font-outfit text-[0.7rem] font-medium ${
          emBoasVindas ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent)]" : "text-[var(--text-muted)]"
        }`}
      >
        <Home size={19} strokeWidth={1.75} />
        <span>Início</span>
      </Link>

      {emBoasVindas ? (
        <a
          href="#rodape"
          className="flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-[18px] font-outfit text-[0.7rem] font-medium text-[var(--text-muted)]"
        >
          <Grid2X2 size={19} strokeWidth={1.75} />
          <span>Sobre</span>
        </a>
      ) : (
        <Link
          to="/login"
          className={`flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-[18px] font-outfit text-[0.7rem] font-medium ${
            emLogin ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent)]" : "text-[var(--text-muted)]"
          }`}
        >
          <LogIn size={19} strokeWidth={1.75} />
          <span>Login</span>
        </Link>
      )}

      {emBoasVindas ? (
        <Link
          to="/login"
          className="flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-[18px] font-outfit text-[0.7rem] font-semibold text-[var(--accent-contrast)] shadow-[0_8px_18px_-6px_rgba(var(--accent-rgb),0.42)]"
          style={{ background: "linear-gradient(180deg, var(--accent) 0%, var(--accent-hover) 100%)" }}
        >
          <LogIn size={19} strokeWidth={1.75} />
          <span>Login</span>
        </Link>
      ) : (
        <Link
          to="/cadastro"
          className={`flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-[18px] font-outfit text-[0.7rem] font-medium ${
            emCadastro ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent)]" : "text-[var(--text-muted)]"
          }`}
        >
          <UserPlus size={19} strokeWidth={1.75} />
          <span>Criar conta</span>
        </Link>
      )}

      {emBoasVindas ? (
        <Link
          to="/cadastro"
          className="flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-[18px] font-outfit text-[0.7rem] font-medium text-[var(--text-muted)]"
        >
          <UserPlus size={19} strokeWidth={1.75} />
          <span>Criar conta</span>
        </Link>
      ) : (
        <button
          type="button"
          onClick={aoClicarAjuda}
          className="flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-[18px] font-outfit text-[0.7rem] font-medium text-[var(--text-muted)]"
        >
          <HelpCircle size={19} strokeWidth={1.75} />
          <span>Ajuda</span>
        </button>
      )}
    </nav>
  );
}
