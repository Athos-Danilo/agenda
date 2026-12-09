import {
  ArrowLeft,
  Clock3,
  HelpCircle,
  LayoutList,
  User,
} from "lucide-react";
import { motion } from "motion/react";
import { Link, useLocation } from "react-router";

import { MOLA_APPLE } from "../../biblioteca/animacoes";
import { IconeLogoTarefas } from "../ui/MarcaTarefas";

interface BarraLateralProps {
  aoAbrirAjuda: () => void;
  aoTrocarConta: () => void;
}

export function BarraLateral({ aoAbrirAjuda, aoTrocarConta }: BarraLateralProps) {
  const local = useLocation();

  const itensPrincipais = [
    {
      chave: "agenda",
      rotulo: "Agenda",
      para: "/agenda",
      ativo: local.pathname === "/agenda",
      icone: Clock3,
    },
    {
      chave: "gestao",
      rotulo: "Gestão de Tarefas",
      para: "/tarefas",
      ativo: local.pathname === "/tarefas",
      icone: LayoutList,
    },
  ];

  return (
    <aside className="app-sidebar" aria-label="Menu principal da aplicação">
      <div>
        <Link
          to="/"
          className="flex items-center gap-2.5 px-2.5 pt-1 pb-6 text-[var(--text-strong)]"
          title="Voltar para boas-vindas"
        >
          <span className="grid h-[34px] w-[34px] place-items-center rounded-[11px] border border-[var(--g-75)] bg-gradient-to-b from-[var(--w-100)] to-[var(--w-91)] text-[var(--text-strong)] shadow-[var(--shadow-xs)]">
            <IconeLogoTarefas tamanho={19} />
          </span>
          <span className="font-bogle text-[1.42rem] leading-none tracking-[0.05em] text-[var(--sidebar-texto-hover)]">
            TAREFAS
          </span>
        </Link>

        <nav className="flex flex-col gap-1.5" aria-label="Navegação do sistema">
          {itensPrincipais.map((item) => {
            const Icone = item.icone;
            return (
              <Link
                key={item.chave}
                to={item.para}
                className={`sidebar-link ${item.ativo ? "is-active" : ""}`}
                aria-current={item.ativo ? "page" : undefined}
              >
                {item.ativo ? (
                  <motion.span
                    layoutId="barraAtivaDesktop"
                    className="sidebar-pill-ativa"
                    transition={MOLA_APPLE}
                  />
                ) : null}
                <Icone size={17} strokeWidth={1.75} className="relative z-10 shrink-0" />
                <span className="relative z-10 truncate">{item.rotulo}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col gap-1 border-t border-[var(--sidebar-divisor)] pt-4">
        <button
          type="button"
          onClick={aoAbrirAjuda}
          className="sidebar-link text-[0.84rem] text-[var(--text-subtle)]"
        >
          <HelpCircle size={16} strokeWidth={1.65} />
          <span>Ajuda</span>
        </button>

        <Link
          to="/perfil"
          className={`sidebar-link text-[0.84rem] ${
            local.pathname === "/perfil" ? "is-active" : "text-[var(--text-subtle)]"
          }`}
          aria-current={local.pathname === "/perfil" ? "page" : undefined}
        >
          {local.pathname === "/perfil" ? (
            <motion.span
              layoutId="barraAtivaDesktop"
              className="sidebar-pill-ativa"
              transition={MOLA_APPLE}
            />
          ) : null}
          <User size={16} strokeWidth={1.7} className="relative z-10 shrink-0" />
          <span className="relative z-10">Perfil e Ajustes</span>
        </Link>

        <button
          type="button"
          onClick={aoTrocarConta}
          className="sidebar-link text-[0.84rem] text-[var(--text-subtle)]"
          title="Voltar para o login"
        >
          <ArrowLeft size={16} strokeWidth={1.65} />
          <span>Trocar conta</span>
        </button>
      </div>
    </aside>
  );
}
