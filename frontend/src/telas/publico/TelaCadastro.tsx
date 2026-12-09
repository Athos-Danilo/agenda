import { useMemo, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";

import { CURVA_APPLE } from "../../biblioteca/animacoes";
import { apiAuth, ErroApi } from "../../biblioteca/api";
import { AvatarUsuario } from "../../componentes/ui/AvatarUsuario";
import { GavetaResponsiva } from "../../componentes/ui/GavetaResponsiva";
import { Interruptor } from "../../componentes/ui/Interruptor";
import { IconeLogoTarefas, MarcaTarefas } from "../../componentes/ui/MarcaTarefas";
import { TextoDividido } from "../../componentes/ui/TextoAnimado";
import { usarInterface } from "../../estados/usarInterface";
import { obterRotaInicialPorPreferencia, usarSessao } from "../../estados/usarSessao";
import { FundoAtmosfericoPublico, NavegacaoPublicaMobile } from "./ComponentesPublicos";

type EtapaCadastro = "etapa1" | "carregando" | "etapa2" | "sucesso";

const OPCOES_FOCO = [
  "Pessoal e Rotina",
  "Trabalho e Projetos",
  "Estudos e Metas",
  "Equipe e Liderança",
];

const OPCOES_VISAO = [
  "Agenda por Horários",
  "Lista Geral",
];

const SUGESTOES_PERGUNTAS = [
  "Qual o nome do seu primeiro animal de estimação?",
  "Em qual cidade você nasceu?",
  "Qual o nome da sua primeira escola?",
];

function calcularIniciaisPrevia(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "US";
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
}

export function TelaCadastro() {
  const navigate = useNavigate();
  const { usuario, preferencias, definirSessao, encerrarSessaoLocal } = usarSessao();
  const { aplicarPreferenciasIniciais } = usarInterface();

  const [etapa, setEtapa] = useState<EtapaCadastro>("etapa1");

  // Etapa 1: dados da conta e recuperacao
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [perguntaSecreta, setPerguntaSecreta] = useState("");
  const [respostaSecreta, setRespostaSecreta] = useState("");
  const [aceitouTermos, setAceitouTermos] = useState(true);
  const [erroEtapa1, setErroEtapa1] = useState("");

  // Etapa 2: preferencias iniciais
  const [focoSelecionado, setFocoSelecionado] = useState("Trabalho e Projetos");
  const [visaoInicial, setVisaoInicial] = useState("Agenda por Horários");
  const [manterConectado, setManterConectado] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const [docModal, setDocModal] = useState<"termos" | "privacidade" | "ajuda" | null>(null);

  const iniciaisPrevia = useMemo(() => calcularIniciaisPrevia(nome), [nome]);

  function avancarParaPersonalizacao(e: React.FormEvent) {
    e.preventDefault();
    const nomeLimpo = nome.trim();
    const emailLimpo = email.trim().toLowerCase();

    if (!nomeLimpo) {
      setErroEtapa1("Informe seu nome para criar a conta.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpo)) {
      setErroEtapa1("Informe um endereço de e-mail válido.");
      return;
    }
    if (senha.length < 6) {
      setErroEtapa1("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }
    if (senha !== confirmarSenha) {
      setErroEtapa1("A confirmação da senha não confere.");
      return;
    }
    if (perguntaSecreta.trim().length < 3) {
      setErroEtapa1("Defina uma pergunta secreta para recuperar a senha caso precise.");
      return;
    }
    if (!respostaSecreta.trim()) {
      setErroEtapa1("Informe a resposta da sua pergunta secreta.");
      return;
    }
    if (!aceitouTermos) {
      setErroEtapa1("Você precisa aceitar os Termos de Uso e Privacidade para continuar.");
      return;
    }

    setErroEtapa1("");
    setEtapa("etapa2");
  }

  async function concluirCadastro(e: React.FormEvent) {
    e.preventDefault();
    setSalvando(true);
    setEtapa("carregando");

    try {
      const resposta = await apiAuth.cadastrar({
        nome: nome.trim(),
        email: email.trim().toLowerCase(),
        senha,
        pergunta_secreta: perguntaSecreta.trim(),
        resposta_secreta: respostaSecreta.trim(),
        foco: focoSelecionado,
        tela_inicial: visaoInicial,
        aceitou_termos: aceitouTermos,
        manter_conectado: manterConectado,
      });

      definirSessao(resposta, manterConectado);
      aplicarPreferenciasIniciais(resposta.preferencias);
      setSenha("");
      setConfirmarSenha("");
      setRespostaSecreta("");
      setEtapa("sucesso");
      toast.success("Conta criada com sucesso!");
    } catch (erro) {
      const msg =
        erro instanceof ErroApi
          ? erro.message
          : "Não foi possível concluir seu cadastro agora.";
      toast.error(msg);
      setErroEtapa1(msg);
      setEtapa("etapa1");
    } finally {
      setSalvando(false);
    }
  }

  const passo1Concluido = etapa === "etapa2" || etapa === "sucesso";
  const passo2Ativo = etapa === "etapa2";
  const passo2Concluido = etapa === "sucesso";

  return (
    <div className="flex min-h-screen flex-col">
      <FundoAtmosfericoPublico />

      <div className="fixed top-5 left-5 z-40 hidden md:block">
        <Link to="/" className="back-pill" aria-label="Voltar para a tela inicial">
          <ChevronLeft size={15} strokeWidth={2} />
          <span className="font-outfit fw-500">Início</span>
        </Link>
      </div>

      <main className="flex flex-1 items-start justify-center px-0 pt-8 pb-9 md:items-center md:py-11">
        <div className="container-publico flex flex-col items-center">
          <div className="mb-5">
            <Link to="/" aria-label="Tarefas, voltar ao início">
              <MarcaTarefas compacto />
            </Link>
          </div>

          <div className="mb-6 max-w-[540px] text-center">
            <span className="font-bogle mb-2.5 inline-block text-[0.88rem] tracking-[0.16em] text-[var(--text-muted)]">
              PRIMEIRO ACESSO · NOVA CONTA
            </span>
            <h1 className="font-outfit m-0 mb-3 text-[clamp(2rem,4vw,2.85rem)] leading-[1.08] tracking-[-0.03em] text-[var(--text-strong)]">
              <TextoDividido
                segmentos={[
                  { texto: "Comece sua ", className: "fw-200 mr-2" },
                  { texto: "agenda", className: "fw-700 mr-2" },
                  { texto: "em ", className: "fw-200 mr-2" },
                  {
                    texto: "poucos segundos.",
                    className: "font-agrave fw-600 is-italic text-[var(--g-32)]",
                  },
                ]}
              />
            </h1>
            <p className="font-agrave m-0 text-[0.98rem] leading-[1.6] text-[var(--text-muted)]">
              Preencha seus dados, escolha uma pergunta secreta para segurança da conta e personalize
              sua visão inicial.
            </p>
          </div>

          <section className="auth-card max-w-[520px]" aria-label="Criação de conta">
            <div
              className="mb-5 flex items-center justify-center gap-2.5 border-b border-[var(--g-88)] pb-4"
              aria-label="Progresso do cadastro"
            >
              <div
                className={`inline-flex items-center gap-1.5 rounded-full border py-1 pr-3 pl-1.5 text-[0.78rem] whitespace-nowrap transition-all ${
                  passo1Concluido
                    ? "border-[var(--g-75)] bg-[var(--w-91)] text-[var(--text-strong)]"
                    : "border-[var(--accent-tint)] bg-[var(--accent-soft)] text-[var(--accent)]"
                }`}
              >
                <span
                  className={`font-bogle grid h-[22px] w-[22px] place-items-center rounded-full text-[0.72rem] ${
                    passo1Concluido
                      ? "bg-[var(--g-32)] text-[var(--w-100)]"
                      : "bg-[var(--accent)] text-[var(--w-100)]"
                  }`}
                >
                  01
                </span>
                <span className="font-outfit fw-600">Dados da Conta</span>
              </div>

              <span className="h-px w-6 bg-[var(--g-75)]" aria-hidden="true" />

              <div
                className={`inline-flex items-center gap-1.5 rounded-full border py-1 pr-3 pl-1.5 text-[0.78rem] whitespace-nowrap transition-all ${
                  passo2Ativo
                    ? "border-[var(--accent-tint)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : passo2Concluido
                      ? "border-[var(--g-75)] bg-[var(--w-91)] text-[var(--text-strong)]"
                      : "border-[var(--g-84)] bg-[var(--w-94)] text-[var(--text-subtle)]"
                }`}
              >
                <span
                  className={`font-bogle grid h-[22px] w-[22px] place-items-center rounded-full text-[0.72rem] ${
                    passo2Ativo
                      ? "bg-[var(--accent)] text-[var(--w-100)]"
                      : passo2Concluido
                        ? "bg-[var(--g-32)] text-[var(--w-100)]"
                        : "bg-[var(--g-84)] text-[var(--text-muted)]"
                  }`}
                >
                  02
                </span>
                <span className="font-outfit fw-600">Personalizar</span>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {etapa === "etapa1" ? (
                <motion.form
                  key="etapa1"
                  onSubmit={avancarParaPersonalizacao}
                  noValidate
                  initial={{ opacity: 0, x: -10, filter: "blur(4px)" }}
                  animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, x: 10, filter: "blur(4px)" }}
                  transition={{ duration: 0.28, ease: CURVA_APPLE }}
                  className="flex flex-col gap-3.5"
                >
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="cadastroNomeInput"
                      className="font-outfit fw-600 text-[0.84rem] text-[var(--text-strong)]"
                    >
                      Nome completo
                    </label>
                    <input
                      id="cadastroNomeInput"
                      type="text"
                      maxLength={120}
                      value={nome}
                      onChange={(e) => {
                        setNome(e.target.value);
                        setErroEtapa1("");
                      }}
                      placeholder="Ex: Ana Clara Ribeiro"
                      className="font-outfit h-11 w-full rounded-[14px] border border-[var(--g-75)] bg-[var(--w-100)] px-3.5 text-[0.92rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="cadastroEmailInput"
                      className="font-outfit fw-600 text-[0.84rem] text-[var(--text-strong)]"
                    >
                      E-mail
                    </label>
                    <input
                      id="cadastroEmailInput"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setErroEtapa1("");
                      }}
                      placeholder="voce@exemplo.com"
                      autoComplete="email"
                      className="font-outfit h-11 w-full rounded-[14px] border border-[var(--g-75)] bg-[var(--w-100)] px-3.5 text-[0.92rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)]"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="cadastroSenhaInput"
                        className="font-outfit fw-600 text-[0.84rem] text-[var(--text-strong)]"
                      >
                        Senha (mín. 6 caracteres)
                      </label>
                      <div className="relative">
                        <input
                          id="cadastroSenhaInput"
                          type={mostrarSenha ? "text" : "password"}
                          value={senha}
                          onChange={(e) => {
                            setSenha(e.target.value);
                            setErroEtapa1("");
                          }}
                          placeholder="Crie uma senha"
                          autoComplete="new-password"
                          className="font-outfit h-11 w-full rounded-[14px] border border-[var(--g-75)] bg-[var(--w-100)] pr-10 pl-3.5 text-[0.9rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)]"
                        />
                        <button
                          type="button"
                          onClick={() => setMostrarSenha((v) => !v)}
                          aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                          className="absolute top-1/2 right-2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-[var(--text-muted)] hover:bg-[var(--w-94)] hover:text-[var(--text-strong)]"
                        >
                          {mostrarSenha ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="cadastroConfirmarSenhaInput"
                        className="font-outfit fw-600 text-[0.84rem] text-[var(--text-strong)]"
                      >
                        Confirmar senha
                      </label>
                      <input
                        id="cadastroConfirmarSenhaInput"
                        type={mostrarSenha ? "text" : "password"}
                        value={confirmarSenha}
                        onChange={(e) => {
                          setConfirmarSenha(e.target.value);
                          setErroEtapa1("");
                        }}
                        placeholder="Repita a senha"
                        autoComplete="new-password"
                        className="font-outfit h-11 w-full rounded-[14px] border border-[var(--g-75)] bg-[var(--w-100)] px-3.5 text-[0.9rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)]"
                      />
                    </div>
                  </div>

                  <div className="rounded-[16px] border border-[var(--g-84)] bg-[var(--w-94)] p-3.5">
                    <span className="font-bogle mb-1 block text-[0.66rem] tracking-[0.12em] text-[var(--accent)]">
                      RECUPERAÇÃO DE SENHA
                    </span>
                    <p className="font-agrave m-0 mb-2.5 text-[0.8rem] text-[var(--text-muted)]">
                      Se você esquecer sua senha, responderá a esta pergunta para criar outra na hora.
                    </p>

                    <div className="mb-2.5 flex flex-wrap gap-1.5">
                      {SUGESTOES_PERGUNTAS.map((sugestao) => (
                        <button
                          key={sugestao}
                          type="button"
                          onClick={() => {
                            setPerguntaSecreta(sugestao);
                            setErroEtapa1("");
                          }}
                          className={`rounded-full border px-2.5 py-1 text-[0.72rem] transition-colors ${
                            perguntaSecreta === sugestao
                              ? "border-[var(--accent-tint)] bg-[var(--accent-soft)] font-semibold text-[var(--accent)]"
                              : "border-[var(--g-80)] bg-[var(--w-100)] text-[var(--text-body)] hover:border-[var(--accent-tint)]"
                          }`}
                        >
                          {sugestao}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-col gap-2.5">
                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor="cadastroPerguntaInput"
                          className="font-outfit fw-600 text-[0.8rem] text-[var(--text-strong)]"
                        >
                          Pergunta secreta
                        </label>
                        <input
                          id="cadastroPerguntaInput"
                          type="text"
                          maxLength={200}
                          value={perguntaSecreta}
                          onChange={(e) => {
                            setPerguntaSecreta(e.target.value);
                            setErroEtapa1("");
                          }}
                          placeholder="Escreva ou escolha uma pergunta acima"
                          className="font-outfit h-10 w-full rounded-[12px] border border-[var(--g-75)] bg-[var(--w-100)] px-3 text-[0.88rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor="cadastroRespostaInput"
                          className="font-outfit fw-600 text-[0.8rem] text-[var(--text-strong)]"
                        >
                          Resposta secreta
                        </label>
                        <input
                          id="cadastroRespostaInput"
                          type="text"
                          maxLength={200}
                          value={respostaSecreta}
                          onChange={(e) => {
                            setRespostaSecreta(e.target.value);
                            setErroEtapa1("");
                          }}
                          placeholder="Sua resposta (não diferencia maiúsculas)"
                          className="font-outfit h-10 w-full rounded-[12px] border border-[var(--g-75)] bg-[var(--w-100)] px-3 text-[0.88rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 px-1">
                    <input
                      id="acceptTermsCheckbox"
                      type="checkbox"
                      checked={aceitouTermos}
                      onChange={(e) => {
                        setAceitouTermos(e.target.checked);
                        setErroEtapa1("");
                      }}
                      className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
                    />
                    <label
                      htmlFor="acceptTermsCheckbox"
                      className="font-agrave text-[0.82rem] leading-[1.45] text-[var(--text-muted)]"
                    >
                      Li e aceito os{" "}
                      <button
                        type="button"
                        onClick={() => setDocModal("termos")}
                        className="font-outfit fw-600 text-[var(--accent)] hover:underline"
                      >
                        Termos de Uso
                      </button>{" "}
                      e a{" "}
                      <button
                        type="button"
                        onClick={() => setDocModal("privacidade")}
                        className="font-outfit fw-600 text-[var(--accent)] hover:underline"
                      >
                        Política de Privacidade
                      </button>
                      .
                    </label>
                  </div>

                  {erroEtapa1 ? (
                    <p className="font-agrave m-0 rounded-[12px] border border-[var(--accent-tint)] bg-[var(--accent-soft)] px-3 py-2 text-[0.82rem] text-[var(--accent-deep)]">
                      {erroEtapa1}
                    </p>
                  ) : null}

                  <button type="submit" className="btn-sso btn-sso-accent mt-1 w-full">
                    <span className="font-outfit fw-600 text-[0.96rem]">
                      Continuar para personalização
                    </span>
                    <ChevronRight size={15} className="sso-chevron" />
                  </button>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--g-88)] pt-4 text-[0.86rem] text-[var(--text-muted)]">
                    <span className="font-agrave">Já possui conta no Tarefas?</span>
                    <Link
                      to="/login"
                      className="font-outfit fw-600 inline-flex items-center gap-1 text-[var(--accent)] hover:translate-x-0.5"
                    >
                      <span>Entrar na minha conta</span>
                      <ChevronRight size={13} />
                    </Link>
                  </div>
                </motion.form>
              ) : null}

              {etapa === "carregando" ? (
                <motion.div
                  key="carregando"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.25, ease: CURVA_APPLE }}
                  className="flex flex-col items-center px-1 py-4 text-center"
                  aria-live="polite"
                >
                  <div className="relative mb-4.5 grid h-[68px] w-[68px] place-items-center text-[var(--accent)]">
                    <span className="oauth-spinner" />
                    <IconeLogoTarefas tamanho={22} />
                  </div>
                  <h2 className="font-outfit fw-600 m-0 mb-1.5 text-[1.24rem] text-[var(--text-strong)]">
                    Criando sua conta
                  </h2>
                  <p className="font-agrave m-0 text-[0.9rem] text-[var(--text-muted)]">
                    Preparando seu espaço pessoal, preferências e chave de recuperação...
                  </p>
                </motion.div>
              ) : null}

              {etapa === "etapa2" ? (
                <motion.div
                  key="etapa2"
                  initial={{ opacity: 0, x: 12, filter: "blur(4px)" }}
                  animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, x: -12, filter: "blur(4px)" }}
                  transition={{ duration: 0.28, ease: CURVA_APPLE }}
                >
                  <div className="mb-4.5 flex items-center gap-3 rounded-[16px] border border-[var(--g-80)] bg-[var(--w-94)] px-3.5 py-3">
                    <AvatarUsuario
                      nome={nome.trim() || "Usuário"}
                      iniciais={iniciaisPrevia}
                      tema="sapphire"
                      tamanho="pq"
                    />
                    <div className="min-w-0 flex-1 leading-tight">
                      <strong className="font-outfit fw-600 block truncate text-[0.9rem] text-[var(--text-strong)]">
                        {nome.trim() || "Nova conta"}
                      </strong>
                      <span className="font-agrave block truncate text-[0.78rem] text-[var(--text-muted)]">
                        {email.trim().toLowerCase()}
                      </span>
                    </div>
                    <span className="font-outfit fw-600 shrink-0 rounded-full border border-[var(--accent-tint)] bg-[var(--accent-soft)] px-2.5 py-1 text-[0.72rem] text-[var(--accent)]">
                      Etapa 2 de 2
                    </span>
                  </div>

                  <form onSubmit={(e) => void concluirCadastro(e)} noValidate>
                    <div className="mb-4.5">
                      <span className="font-outfit fw-600 mb-2 block text-[0.84rem] text-[var(--text-strong)]">
                        Foco principal das suas tarefas
                      </span>
                      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Foco principal">
                        {OPCOES_FOCO.map((item) => (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setFocoSelecionado(item)}
                            className={`rounded-full border px-3.5 py-2 text-[0.82rem] transition-all ${
                              focoSelecionado === item
                                ? "border-[var(--accent-tint)] bg-[var(--accent-soft)] font-semibold text-[var(--accent)]"
                                : "border-[var(--g-80)] bg-[var(--w-94)] font-medium text-[var(--text-body)] hover:border-[var(--accent-tint)]"
                            }`}
                          >
                            {item}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mb-4.5">
                      <span className="font-outfit fw-600 mb-2 block text-[0.84rem] text-[var(--text-strong)]">
                        Visão inicial preferida
                      </span>
                      <div
                        className="grid grid-cols-2 gap-1.5 rounded-[16px] border border-[var(--g-80)] bg-[var(--w-91)] p-1.5"
                        role="radiogroup"
                        aria-label="Visão inicial"
                      >
                        {OPCOES_VISAO.map((opcao) => (
                          <button
                            key={opcao}
                            type="button"
                            onClick={() => setVisaoInicial(opcao)}
                            className={`rounded-[12px] px-2.5 py-2 text-[0.8rem] transition-all ${
                              visaoInicial === opcao
                                ? "bg-[var(--w-100)] font-semibold text-[var(--accent)] shadow-[var(--shadow-xs)]"
                                : "font-medium text-[var(--text-muted)]"
                            }`}
                          >
                            {opcao}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mb-5 flex items-center gap-3 rounded-[14px] border border-[var(--g-84)] bg-[var(--w-98)] px-3.5 py-2.5">
                      <Interruptor
                        id="cadastroManterToggle"
                        marcado={manterConectado}
                        aoAlternar={setManterConectado}
                        rotuloAria="Manter sessão conectada neste dispositivo"
                      />
                      <label
                        htmlFor="cadastroManterToggle"
                        className="font-agrave cursor-pointer text-[0.84rem] text-[var(--text-muted)]"
                      >
                        Manter sessão conectada neste dispositivo
                      </label>
                    </div>

                    <div className="flex flex-col gap-2.5">
                      <button
                        type="submit"
                        disabled={salvando}
                        className="btn-sso btn-sso-accent w-full"
                      >
                        <span className="font-outfit fw-600 text-[0.96rem]">
                          {salvando ? "Criando conta..." : "Concluir cadastro"}
                        </span>
                        <ChevronRight size={15} className="sso-chevron" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setEtapa("etapa1")}
                        className="font-outfit fw-500 px-3 py-1.5 text-[0.85rem] text-[var(--text-muted)] hover:text-[var(--accent)]"
                      >
                        Voltar e revisar dados
                      </button>
                    </div>
                  </form>
                </motion.div>
              ) : null}

              {etapa === "sucesso" && usuario ? (
                <motion.div
                  key="sucesso"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: CURVA_APPLE }}
                  className="flex flex-col items-center px-1 py-2 text-center"
                  aria-live="polite"
                >
                  <div className="mb-4 grid h-[58px] w-[58px] place-items-center rounded-full border-[1.5px] border-[var(--accent-tint)] bg-[var(--accent-soft)] text-[var(--accent)]">
                    <Check size={24} strokeWidth={2.3} />
                  </div>

                  <h2 className="font-outfit fw-600 m-0 mb-1.5 text-[1.24rem] text-[var(--text-strong)]">
                    Conta criada com sucesso
                  </h2>
                  <p className="font-agrave m-0 mb-4.5 text-[0.9rem] text-[var(--text-muted)]">
                    Sua agenda personalizada e sua pergunta secreta de recuperação já estão ativas.
                  </p>

                  <div className="mb-4.5 w-full rounded-[18px] border border-[var(--g-80)] bg-[var(--w-94)] p-3.5">
                    <div className="mb-3 flex items-center gap-3 border-b border-[var(--g-84)] pb-3 text-left">
                      <AvatarUsuario
                        nome={usuario.nome}
                        iniciais={usuario.iniciais}
                        urlAvatar={usuario.url_avatar}
                        tema={usuario.tema_avatar}
                        tamanho="pq"
                      />
                      <div className="min-w-0 flex-1 leading-tight">
                        <strong className="font-outfit fw-600 block truncate text-[0.9rem] text-[var(--text-strong)]">
                          {usuario.nome}
                        </strong>
                        <span className="font-agrave block truncate text-[0.78rem] text-[var(--text-muted)]">
                          {usuario.email}
                        </span>
                      </div>
                      <span className="font-outfit fw-600 rounded-full border border-[var(--accent-tint)] bg-[var(--accent-soft)] px-2.5 py-1 text-[0.72rem] text-[var(--accent)]">
                        Nova
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 text-left">
                      <div className="flex flex-col gap-0.5 rounded-[12px] border border-[var(--g-84)] bg-[var(--w-100)] px-3 py-2">
                        <span className="font-outfit text-[0.72rem] text-[var(--text-subtle)]">
                          Foco
                        </span>
                        <strong className="font-outfit fw-600 text-[0.8rem] text-[var(--text-strong)]">
                          {usuario.foco}
                        </strong>
                      </div>
                      <div className="flex flex-col gap-0.5 rounded-[12px] border border-[var(--g-84)] bg-[var(--w-100)] px-3 py-2">
                        <span className="font-outfit text-[0.72rem] text-[var(--text-subtle)]">
                          Tela inicial
                        </span>
                        <strong className="font-outfit fw-600 text-[0.8rem] text-[var(--text-strong)]">
                          {preferencias.tela_inicial}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="flex w-full flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(obterRotaInicialPorPreferencia(preferencias.tela_inicial))
                      }
                      className="btn-sso btn-sso-accent w-full"
                    >
                      <span className="font-outfit fw-600 text-[0.96rem]">Abrir minha Agenda</span>
                      <ChevronRight size={15} className="sso-chevron" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        encerrarSessaoLocal();
                        setEtapa("etapa1");
                      }}
                      className="font-outfit fw-500 px-3 py-1.5 text-[0.85rem] text-[var(--text-muted)] hover:text-[var(--accent)]"
                    >
                      Criar outra conta
                    </button>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </section>

          <div className="mt-5.5 flex flex-col items-center gap-2 text-center">
            <div className="inline-flex max-w-[340px] items-start gap-2 text-left text-[0.82rem] text-[var(--text-muted)] sm:max-w-none sm:items-center sm:text-center">
              <ShieldCheck size={15} className="mt-0.5 shrink-0 text-[var(--accent)] sm:mt-0" />
              <span className="font-agrave">
                Sua senha e resposta secreta são protegidas com hash criptográfico no servidor.
              </span>
            </div>

            <button
              type="button"
              onClick={() => setDocModal("ajuda")}
              className="font-outfit fw-500 text-[0.82rem] text-[var(--accent)] hover:underline hover:underline-offset-4"
            >
              Dúvidas sobre o cadastro?
            </button>
          </div>
        </div>
      </main>

      <NavegacaoPublicaMobile aoClicarAjuda={() => setDocModal("ajuda")} />

      <GavetaResponsiva
        aberto={docModal !== null}
        aoFechar={() => setDocModal(null)}
        kicker="INFORMAÇÕES · TAREFAS"
        titulo={
          docModal === "termos"
            ? "Termos de Uso"
            : docModal === "privacidade"
              ? "Política de Privacidade"
              : "Como funciona o cadastro"
        }
        descricao={
          docModal === "termos"
            ? "Aplicação web Tarefas para organização pessoal e de projetos com agenda diária, blocos de foco e entregas hierárquicas."
            : docModal === "privacidade"
              ? "Armazenamos apenas nome, e-mail, senha protegida, pergunta secreta e preferências fornecidos por você. É possível editar ou apagar tudo em Configurações de Perfil."
              : "Preencha nome, e-mail, senha e uma pergunta secreta na etapa 01, defina seu foco inicial na etapa 02 e comece imediatamente."
        }
      >
        <button
          type="button"
          onClick={() => setDocModal(null)}
          className="btn-sso btn-sso-accent w-full"
        >
          <span className="font-outfit fw-600">Entendi</span>
        </button>
      </GavetaResponsiva>
    </div>
  );
}
