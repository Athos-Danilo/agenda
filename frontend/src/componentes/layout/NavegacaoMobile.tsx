import { CalendarDays, ListTodo, Plus, User } from "lucide-react";
import { motion } from "motion/react";
import { Link, useLocation, useNavigate } from "react-router";

import { MOLA_APPLE } from "../../biblioteca/animacoes";

interface NavegacaoMobileProps {
  aoClicarMais?: () => void;
  aoClicarConta?: () => void;
}

export function NavegacaoMobile({ aoClicarMais, aoClicarConta }: NavegacaoMobileProps) {
  const local = useLocation();
  const navigate = useNavigate();

  const linksEsquerda = [
    { chave: "agenda", rotulo: "Agenda", para: "/agenda", ativo: local.pathname === "/agenda", icone: CalendarDays },
    { chave: "tarefas", rotulo: "Tarefas", para: "/tarefas", ativo: local.pathname === "/tarefas", icone: ListTodo },
  ];

  const emPerfil = local.pathname === "/perfil";

  return (
    <nav className="mobile-bottom-nav nav-4" aria-label="Menu inferior mobile">
      {linksEsquerda.map((item) => {
        const Icone = item.icone;
        return (
          <Link
            key={item.chave}
            to={item.para}
            aria-current={item.ativo ? "page" : undefined}
            className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-[16px] font-outfit text-[0.67rem] font-medium transition-colors ${
              item.ativo ? "font-semibold text-[var(--accent)]" : "text-[var(--text-muted)]"
            }`}
          >
            {item.ativo ? (
              <motion.span
                layoutId="mobileNavActivePill"
                className="absolute inset-0 rounded-[16px] bg-[var(--accent-soft)]"
                transition={MOLA_APPLE}
              />
            ) : null}
            <Icone size={19} strokeWidth={1.75} className="relative z-10" />
            <span className="relative z-10">{item.rotulo}</span>
          </Link>
        );
      })}

      <motion.button
        type="button"
        whileTap={{ scale: 0.94 }}
        onClick={() => {
          if (aoClicarMais) {
            aoClicarMais();
          } else {
            navigate("/tarefas/nova");
          }
        }}
        aria-label="Nova tarefa"
        className="mx-auto grid h-[46px] w-[46px] place-items-center rounded-full text-[var(--accent-contrast)] shadow-[0_10px_22px_-6px_rgba(var(--accent-rgb),0.5),inset_0_1px_0_rgba(255,255,255,0.35)]"
        style={{ background: "linear-gradient(180deg, var(--accent-bright) 0%, var(--accent) 100%)" }}
      >
        <Plus size={21} strokeWidth={2.2} />
      </motion.button>

      {aoClicarConta && !emPerfil ? (
        <button
          type="button"
          onClick={aoClicarConta}
          className="relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-[16px] font-outfit text-[0.67rem] font-medium text-[var(--text-muted)]"
        >
          <User size={19} strokeWidth={1.75} />
          <span>Conta</span>
        </button>
      ) : (
        <Link
          to="/perfil"
          aria-current={emPerfil ? "page" : undefined}
          className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-[16px] font-outfit text-[0.67rem] font-medium transition-colors ${
            emPerfil ? "font-semibold text-[var(--accent)]" : "text-[var(--text-muted)]"
          }`}
        >
          {emPerfil ? (
            <motion.span
              layoutId="mobileNavActivePill"
              className="absolute inset-0 rounded-[16px] bg-[var(--accent-soft)]"
              transition={MOLA_APPLE}
            />
          ) : null}
          <User size={19} strokeWidth={1.75} className="relative z-10" />
          <span className="relative z-10">Conta</span>
        </Link>
      )}
    </nav>
  );
}
