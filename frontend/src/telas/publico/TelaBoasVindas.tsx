import { useState } from "react";
import { Headphones, LogIn, Mail, ShieldCheck, UserPlus } from "lucide-react";
import { motion } from "motion/react";
import { useNavigate } from "react-router";

import { CURVA_APPLE } from "../../biblioteca/animacoes";
import { BotaoAcesso } from "../../componentes/ui/BotaoAcesso";
import { GavetaResponsiva } from "../../componentes/ui/GavetaResponsiva";
import { IconeLogoTarefas, MarcaTarefas } from "../../componentes/ui/MarcaTarefas";
import { TextoDividido } from "../../componentes/ui/TextoAnimado";
import { FundoAtmosfericoPublico, NavegacaoPublicaMobile } from "./ComponentesPublicos";

const TEXTOS_RODAPE: Record<string, { kicker: string; titulo: string; desc: string }> = {
  privacidade: {
    kicker: "PRIVACIDADE · TAREFAS",
    titulo: "Política de Privacidade",
    desc: "Seus dados de agenda, compromissos e subtarefas pertencem exclusivamente a você e ficam protegidos por senha com criptografia segura.",
  },
  seguranca: {
    kicker: "SEGURANÇA DE DADOS · TAREFAS",
    titulo: "Segurança de Dados",
    desc: "Utilizamos conexões protegidas, senhas armazenadas com hash seguro e pergunta secreta pessoal para recuperação direta de acesso.",
  },
  termos: {
    kicker: "TERMOS · TAREFAS",
    titulo: "Termos de Uso",
    desc: "Aplicação web Tarefas para organização pessoal e de projetos com agenda diária, tarefas do dia todo e entregas hierárquicas.",
  },
  lgpd: {
    kicker: "CONFORMIDADE · LGPD",
    titulo: "Conformidade e LGPD",
    desc: "Coletamos apenas nome, e-mail, senha protegida, pergunta secreta e preferências informados por você no cadastro.",
  },
  instagram: {
    kicker: "REDE SOCIAL · INSTAGRAM",
    titulo: "Tarefas no Instagram (@tarefas.app)",
    desc: "Canal para novidades de design, dicas de produtividade e atualizações do aplicativo.",
  },
  facebook: {
    kicker: "REDE SOCIAL · FACEBOOK",
    titulo: "Tarefas no Facebook (/tarefasapp)",
    desc: "Página para comunicados e comunidade de usuários do Tarefas.",
  },
  twitter: {
    kicker: "REDE SOCIAL · TWITTER",
    titulo: "Tarefas no Twitter (@tarefasapp)",
    desc: "Perfil para atualizações rápidas de lançamento e notas de versão.",
  },
};

export function TelaBoasVindas() {
  const navigate = useNavigate();
  const [topicoModal, setTopicoModal] = useState<string | null>(null);
  const infoAtiva = topicoModal ? TEXTOS_RODAPE[topicoModal] : null;

  return (
    <div className="flex min-h-screen flex-col">
      <FundoAtmosfericoPublico />

      <main className="flex flex-1 items-center">
        {/* Secao 1: Hero / Boas-vindas */}
        <section className="hero-section w-full" id="boas-vindas">
          <div className="container-publico flex flex-col items-center text-center">
            <div className="mb-6">
              <MarcaTarefas />
            </div>

            <h1 className="m-0 mb-5 flex max-w-[860px] flex-col items-center">
              <span className="hero-headline font-outfit">
                <TextoDividido
                  segmentos={[
                    { texto: "Sua agenda com ", className: "fw-200 mr-2" },
                    { texto: "clareza absoluta", className: "fw-700 text-black" },
                    { texto: ", ", className: "fw-200 mr-2" },
                    {
                      texto: "rotina fluida",
                      className: "font-agrave fw-600 is-italic px-0.5 text-black",
                    },
                    { texto: " e ", className: "fw-200 mx-2" },
                    { texto: "tarefas compostas", className: "fw-600 text-black" },
                    { texto: ".", className: "fw-300" },
                  ]}
                />
              </span>
            </h1>

            <motion.p
              className="font-agrave m-0 mb-9 max-w-[700px] text-balance text-[clamp(1.02rem,1.55vw,1.18rem)] leading-[1.65] text-[var(--text-muted)]"
              initial={{ opacity: 0, y: 16, filter: "blur(5px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.65, delay: 0.34, ease: CURVA_APPLE }}
            >
              Um espaço calmo e <em className="is-italic fw-500">meticulosamente desenhado</em> para
              organizar seu dia,{" "}
              <strong className="fw-700 text-[var(--text-strong)]">hierarquizar entregas</strong> e
              dividir objetivos em subtarefas com acesso simples e seguro.
            </motion.p>

            <motion.div
              className="flex w-full flex-col items-center gap-3.5"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.44, ease: CURVA_APPLE }}
            >
              <div
                className="flex w-full flex-col justify-center gap-3.5 sm:w-auto sm:flex-row sm:flex-wrap"
                role="group"
                aria-label="Acesso à conta"
              >
                <BotaoAcesso
                  rotulo="Entrar na minha conta"
                  icone={<LogIn size={17} strokeWidth={2.1} />}
                  variante="claro"
                  aoClicar={() => navigate("/login")}
                />
                <BotaoAcesso
                  rotulo="Criar nova conta"
                  icone={<UserPlus size={17} strokeWidth={2.1} />}
                  variante="safira"
                  aoClicar={() => navigate("/cadastro")}
                />
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Rodape Profissional */}
      <footer className="site-footer" id="rodape">
        <div className="container-publico">
          <div className="footer-grid">
            <div className="flex flex-col items-start gap-3.5">
              <a href="#boas-vindas" className="inline-flex items-center gap-2.5 text-[var(--text-strong)]">
                <span className="grid h-[34px] w-[34px] place-items-center rounded-[10px] border border-[var(--border-hairline)] bg-gradient-to-b from-[var(--w-100)] to-[var(--w-91)] shadow-[var(--shadow-xs)]">
                  <IconeLogoTarefas tamanho={19} />
                </span>
                <span className="font-bogle text-[1.42rem] leading-none text-[var(--text-strong)]">
                  TAREFAS
                </span>
              </a>

              <p className="font-agrave m-0 max-w-[300px] text-[0.9rem] leading-[1.6] text-[var(--text-muted)]">
                Agenda minimalista para organizar compromissos, proteger horários de foco e
                acompanhar tarefas compostas com clareza.
              </p>

              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--g-80)] bg-[var(--w-100)] px-3.5 py-1.5 text-[0.78rem] text-[var(--text-strong)] shadow-[var(--shadow-xs)]">
                <ShieldCheck size={14} className="text-[var(--accent)]" />
                <span className="font-outfit fw-500">Dados protegidos com criptografia</span>
              </div>
            </div>

            <div>
              <h3 className="font-outfit fw-600 m-0 mb-3.5 text-[0.92rem] text-[var(--text-strong)]">
                Segurança e Privacidade
              </h3>
              <ul className="font-agrave m-0 flex list-none flex-col gap-2.5 p-0 text-[0.9rem] text-[var(--text-muted)]">
                {[
                  { id: "privacidade", rotulo: "Política de Privacidade" },
                  { id: "seguranca", rotulo: "Segurança de Dados" },
                  { id: "termos", rotulo: "Termos de Uso" },
                  { id: "lgpd", rotulo: "Conformidade e LGPD" },
                ].map((link) => (
                  <li key={link.id}>
                    <button
                      type="button"
                      onClick={() => setTopicoModal(link.id)}
                      className="text-left transition-colors hover:text-[var(--accent)] hover:underline hover:underline-offset-4"
                    >
                      {link.rotulo}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-outfit fw-600 m-0 mb-3.5 text-[0.92rem] text-[var(--text-strong)]">
                Contato e Suporte
              </h3>
              <ul className="font-agrave m-0 flex list-none flex-col gap-2.5 p-0 text-[0.9rem] text-[var(--text-body)]">
                <li>
                  <a
                    href="mailto:contato@tarefas.app.br"
                    className="group inline-flex items-center gap-2.5 hover:text-[var(--accent)]"
                  >
                    <span className="grid h-7 w-7 place-items-center rounded-[9px] border border-[var(--g-80)] bg-[var(--w-100)] text-[var(--text-strong)] group-hover:border-[var(--accent-tint)] group-hover:bg-[var(--accent-soft)] group-hover:text-[var(--accent)]">
                      <Mail size={14} />
                    </span>
                    <span>contato@tarefas.app.br</span>
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:suporte@tarefas.app.br"
                    className="group inline-flex items-center gap-2.5 hover:text-[var(--accent)]"
                  >
                    <span className="grid h-7 w-7 place-items-center rounded-[9px] border border-[var(--g-80)] bg-[var(--w-100)] text-[var(--text-strong)] group-hover:border-[var(--accent-tint)] group-hover:bg-[var(--accent-soft)] group-hover:text-[var(--accent)]">
                      <Headphones size={14} />
                    </span>
                    <span>suporte@tarefas.app.br</span>
                  </a>
                </li>
                <li className="font-outfit pt-0.5 text-[0.78rem] text-[var(--text-subtle)]">
                  Atendimento de segunda a sexta, 09h às 18h
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-outfit fw-600 m-0 mb-3.5 text-[0.92rem] text-[var(--text-strong)]">
                Redes Sociais
              </h3>
              <p className="font-agrave m-0 mb-3.5 text-[0.88rem] text-[var(--text-muted)]">
                Acompanhe novidades e atualizações do produto.
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: "instagram", rotulo: "Instagram" },
                  { id: "facebook", rotulo: "Facebook" },
                  { id: "twitter", rotulo: "Twitter" },
                ].map((rede) => (
                  <button
                    key={rede.id}
                    type="button"
                    onClick={() => setTopicoModal(rede.id)}
                    className="social-pill font-outfit fw-500"
                  >
                    {rede.rotulo}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3.5 pt-5">
            <span className="font-outfit text-[0.82rem] text-[var(--text-muted)]">
              © 2026 Tarefas. Todos os direitos reservados.
            </span>
            <span className="font-agrave is-italic text-[0.84rem] text-[var(--text-subtle)]">
              Agenda minimalista e organização diária
            </span>
          </div>
        </div>
      </footer>

      <NavegacaoPublicaMobile />

      <GavetaResponsiva
        aberto={Boolean(infoAtiva)}
        aoFechar={() => setTopicoModal(null)}
        kicker={infoAtiva?.kicker}
        titulo={infoAtiva?.titulo ?? ""}
        descricao={infoAtiva?.desc}
      >
        <button
          type="button"
          onClick={() => setTopicoModal(null)}
          className="btn-sso btn-sso-accent w-full"
        >
          <span className="font-outfit fw-600">Entendi</span>
        </button>
      </GavetaResponsiva>
    </div>
  );
}
