import { useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
} from "lucide-react";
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

type EtapaLogin = "padrao" | "carregando" | "sucesso";
type ModoFormulario = "login" | "recuperar";

export function TelaLogin() {
  const navigate = useNavigate();
  const { contasRecentes, definirSessao, encerrarSessaoLocal, usuario, preferencias } = usarSessao();
  const { aplicarPreferenciasIniciais } = usarInterface();

  const senhaInputRef = useRef<HTMLInputElement | null>(null);

  const [etapa, setEtapa] = useState<EtapaLogin>("padrao");
  const [modo, setModo] = useState<ModoFormulario>("login");
  const [manterConectado, setManterConectado] = useState(true);

  // Campos do login
  const [email, setEmail] = useState(contasRecentes[0]?.email ?? "");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erroLogin, setErroLogin] = useState("");

  // Campos do fluxo Esqueci minha senha
  const [emailRecuperacao, setEmailRecuperacao] = useState("");
  const [perguntaCarregada, setPerguntaCarregada] = useState<string | null>(null);
  const [respostaSecreta, setRespostaSecreta] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarNovaSenha, setConfirmarNovaSenha] = useState("");
  const [mostrarNovaSenha, setMostrarNovaSenha] = useState(false);
  const [erroRecuperacao, setErroRecuperacao] = useState("");
  const [processandoRecuperacao, setProcessandoRecuperacao] = useState(false);

  const [ajudaAberta, setAjudaAberta] = useState(false);

  function selecionarContaRecente(emailConta: string) {
    setEmail(emailConta);
    setErroLogin("");
    setModo("login");
    requestAnimationFrame(() => {
      senhaInputRef.current?.focus();
    });
  }

  async function tratarEnvioLogin(e: React.FormEvent) {
    e.preventDefault();
    const emailLimpo = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpo)) {
      setErroLogin("Informe um endereço de e-mail válido.");
      return;
    }
    if (!senha) {
      setErroLogin("Digite sua senha para entrar.");
      return;
    }

    setErroLogin("");
    setEtapa("carregando");

    try {
      const resposta = await apiAuth.entrar({
        email: emailLimpo,
        senha,
        manter_conectado: manterConectado,
      });
      definirSessao(resposta, manterConectado);
      aplicarPreferenciasIniciais(resposta.preferencias);
      setSenha("");
      setEtapa("sucesso");
    } catch (erro) {
      setEtapa("padrao");
      const msg =
        erro instanceof ErroApi
          ? erro.message
          : "Não foi possível entrar agora. Tente novamente.";
      setErroLogin(msg);
      toast.error(msg);
    }
  }

  function abrirRecuperacaoSenha() {
    setEmailRecuperacao(email.trim().toLowerCase());
    setPerguntaCarregada(null);
    setRespostaSecreta("");
    setNovaSenha("");
    setConfirmarNovaSenha("");
    setErroRecuperacao("");
    setModo("recuperar");
  }

  async function buscarPergunta(e: React.FormEvent) {
    e.preventDefault();
    const emailLimpo = emailRecuperacao.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpo)) {
      setErroRecuperacao("Informe o e-mail cadastrado na sua conta.");
      return;
    }

    setErroRecuperacao("");
    setProcessandoRecuperacao(true);
    try {
      const dados = await apiAuth.buscarPerguntaSecreta(emailLimpo);
      setEmailRecuperacao(dados.email);
      setPerguntaCarregada(dados.pergunta_secreta);
    } catch (erro) {
      const msg =
        erro instanceof ErroApi
          ? erro.message
          : "Não foi possível localizar a pergunta secreta desta conta.";
      setErroRecuperacao(msg);
    } finally {
      setProcessandoRecuperacao(false);
    }
  }

  async function redefinirSenha(e: React.FormEvent) {
    e.preventDefault();
    if (!respostaSecreta.trim()) {
      setErroRecuperacao("Digite a resposta da sua pergunta secreta.");
      return;
    }
    if (novaSenha.length < 6) {
      setErroRecuperacao("A nova senha deve ter pelo menos 6 caracteres.");
      return;
    }
    if (novaSenha !== confirmarNovaSenha) {
      setErroRecuperacao("As senhas digitadas não coincidem.");
      return;
    }

    setErroRecuperacao("");
    setProcessandoRecuperacao(true);
    try {
      await apiAuth.redefinirSenhaPorPergunta({
        email: emailRecuperacao.trim().toLowerCase(),
        resposta_secreta: respostaSecreta,
        nova_senha: novaSenha,
      });
      toast.success("Senha redefinida com sucesso! Agora você já pode entrar.");
      setEmail(emailRecuperacao.trim().toLowerCase());
      setSenha("");
      setErroLogin("");
      setModo("login");
      setPerguntaCarregada(null);
      requestAnimationFrame(() => {
        senhaInputRef.current?.focus();
      });
    } catch (erro) {
      const msg =
        erro instanceof ErroApi
          ? erro.message
          : "Não foi possível redefinir a senha.";
      setErroRecuperacao(msg);
    } finally {
      setProcessandoRecuperacao(false);
    }
  }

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

          <div className="mb-6 max-w-[520px] text-center">
            <span className="font-bogle mb-2.5 inline-block text-[0.88rem] tracking-[0.16em] text-[var(--text-muted)]">
              ACESSO SEGURO · TAREFAS
            </span>
            <h1 className="font-outfit m-0 mb-3 text-[clamp(2rem,4vw,2.85rem)] leading-[1.08] tracking-[-0.03em] text-[var(--text-strong)]">
              <TextoDividido
                segmentos={[
                  { texto: "Entre na sua ", className: "fw-200 mr-2" },
                  { texto: "agenda", className: "fw-700 mr-2" },
                  { texto: "de forma ", className: "fw-200 mr-2" },
                  {
                    texto: "direta.",
                    className: "font-agrave fw-600 is-italic text-[var(--g-32)]",
                  },
                ]}
              />
            </h1>
            <p className="font-agrave m-0 text-[0.98rem] leading-[1.6] text-[var(--text-muted)]">
              Informe seu e-mail e senha para retomar seus horários, entregas e tarefas compostas.
            </p>
          </div>

          <section className="auth-card max-w-[460px]" aria-label="Autenticação da conta">
            <AnimatePresence mode="wait">
              {etapa === "padrao" && modo === "login" ? (
                <motion.div
                  key="login"
                  initial={{ opacity: 0, x: -10, filter: "blur(4px)" }}
                  animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, x: 10, filter: "blur(4px)" }}
                  transition={{ duration: 0.28, ease: CURVA_APPLE }}
                >
                  {contasRecentes.length > 0 ? (
                    <div className="mb-4.5">
                      <span className="font-bogle mb-2 block text-[0.68rem] tracking-[0.12em] text-[var(--text-subtle)]">
                        ACESSOS RECENTES NESTE DISPOSITIVO
                      </span>
                      <div className="flex flex-col gap-2" role="list" aria-label="Contas recentes">
                        {contasRecentes.slice(0, 2).map((conta, indice) => (
                          <button
                            key={conta.email}
                            type="button"
                            onClick={() => selecionarContaRecente(conta.email)}
                            className="account-row group"
                          >
                            <AvatarUsuario
                              nome={conta.nome}
                              iniciais={conta.iniciais}
                              tema={indice === 0 ? "sapphire" : "graphite"}
                              tamanho="pq"
                            />
                            <span className="flex min-w-0 flex-1 flex-col leading-tight">
                              <strong className="font-outfit fw-600 truncate text-[0.9rem] text-[var(--text-strong)]">
                                {conta.nome}
                              </strong>
                              <span className="font-agrave truncate text-[0.79rem] text-[var(--text-muted)]">
                                {conta.email}
                              </span>
                            </span>
                            <span className="font-outfit fw-500 inline-flex shrink-0 items-center gap-0.5 text-[0.78rem] text-[var(--text-muted)] group-hover:text-[var(--accent)]">
                              Preencher
                              <ChevronRight size={13} />
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  <form onSubmit={(e) => void tratarEnvioLogin(e)} noValidate className="flex flex-col gap-3.5">
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="loginEmailInput"
                        className="font-outfit fw-600 text-[0.84rem] text-[var(--text-strong)]"
                      >
                        E-mail
                      </label>
                      <input
                        id="loginEmailInput"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setErroLogin("");
                        }}
                        placeholder="voce@exemplo.com"
                        autoComplete="email"
                        className="font-outfit h-11 w-full rounded-[14px] border border-[var(--g-75)] bg-[var(--w-100)] px-3.5 text-[0.92rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)]"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="loginSenhaInput"
                          className="font-outfit fw-600 text-[0.84rem] text-[var(--text-strong)]"
                        >
                          Senha
                        </label>
                        <button
                          type="button"
                          onClick={abrirRecuperacaoSenha}
                          className="font-outfit fw-500 text-[0.79rem] text-[var(--accent)] hover:underline hover:underline-offset-4"
                        >
                          Esqueci minha senha
                        </button>
                      </div>

                      <div className="relative">
                        <input
                          ref={senhaInputRef}
                          id="loginSenhaInput"
                          type={mostrarSenha ? "text" : "password"}
                          value={senha}
                          onChange={(e) => {
                            setSenha(e.target.value);
                            setErroLogin("");
                          }}
                          placeholder="Digite sua senha"
                          autoComplete="current-password"
                          className="font-outfit h-11 w-full rounded-[14px] border border-[var(--g-75)] bg-[var(--w-100)] pr-11 pl-3.5 text-[0.92rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)]"
                        />
                        <button
                          type="button"
                          onClick={() => setMostrarSenha((v) => !v)}
                          aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                          className="absolute top-1/2 right-2.5 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-[var(--text-muted)] hover:bg-[var(--w-94)] hover:text-[var(--text-strong)]"
                        >
                          {mostrarSenha ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>

                    {erroLogin ? (
                      <p className="font-agrave m-0 rounded-[12px] border border-[var(--accent-tint)] bg-[var(--accent-soft)] px-3 py-2 text-[0.82rem] text-[var(--accent-deep)]">
                        {erroLogin}
                      </p>
                    ) : null}

                    <div className="flex items-center gap-3 pt-1">
                      <Interruptor
                        id="manterConectadoToggle"
                        marcado={manterConectado}
                        aoAlternar={setManterConectado}
                        rotuloAria="Manter sessão conectada neste dispositivo"
                      />
                      <label
                        htmlFor="manterConectadoToggle"
                        className="font-agrave cursor-pointer text-[0.84rem] text-[var(--text-muted)]"
                      >
                        Manter sessão conectada neste dispositivo
                      </label>
                    </div>

                    <button type="submit" className="btn-sso btn-sso-accent mt-1 w-full">
                      <span className="font-outfit fw-600 text-[0.96rem]">
                        Entrar na minha conta
                      </span>
                      <ChevronRight size={15} className="sso-chevron" />
                    </button>
                  </form>

                  <div className="mt-4.5 flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--g-88)] pt-4 text-[0.86rem] text-[var(--text-muted)]">
                    <span className="font-agrave">Ainda não usa o Tarefas?</span>
                    <Link
                      to="/cadastro"
                      className="font-outfit fw-600 inline-flex items-center gap-1 text-[var(--accent)] hover:translate-x-0.5"
                    >
                      <span>Criar nova conta</span>
                      <ChevronRight size={13} />
                    </Link>
                  </div>
                </motion.div>
              ) : null}

              {etapa === "padrao" && modo === "recuperar" ? (
                <motion.div
                  key="recuperar"
                  initial={{ opacity: 0, x: 10, filter: "blur(4px)" }}
                  animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, x: -10, filter: "blur(4px)" }}
                  transition={{ duration: 0.28, ease: CURVA_APPLE }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setErroRecuperacao("");
                      setModo("login");
                    }}
                    className="font-outfit fw-500 mb-3 inline-flex items-center gap-1 text-[0.82rem] text-[var(--text-muted)] hover:text-[var(--accent)]"
                  >
                    <ChevronLeft size={14} />
                    <span>Voltar para o login</span>
                  </button>

                  <div className="mb-4 flex items-start gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[13px] border border-[var(--accent-tint)] bg-[var(--accent-soft)] text-[var(--accent)]">
                      <KeyRound size={18} />
                    </span>
                    <div>
                      <h2 className="font-outfit fw-600 m-0 text-[1.12rem] text-[var(--text-strong)]">
                        Recuperar senha
                      </h2>
                      <p className="font-agrave m-0 mt-0.5 text-[0.84rem] text-[var(--text-muted)]">
                        Responda à sua pergunta secreta cadastrada para definir uma nova senha.
                      </p>
                    </div>
                  </div>

                  {!perguntaCarregada ? (
                    <form
                      onSubmit={(e) => void buscarPergunta(e)}
                      noValidate
                      className="flex flex-col gap-3.5"
                    >
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="recuperacaoEmailInput"
                          className="font-outfit fw-600 text-[0.84rem] text-[var(--text-strong)]"
                        >
                          E-mail da conta
                        </label>
                        <input
                          id="recuperacaoEmailInput"
                          type="email"
                          value={emailRecuperacao}
                          onChange={(e) => {
                            setEmailRecuperacao(e.target.value);
                            setErroRecuperacao("");
                          }}
                          placeholder="voce@exemplo.com"
                          autoComplete="email"
                          className="font-outfit h-11 w-full rounded-[14px] border border-[var(--g-75)] bg-[var(--w-100)] px-3.5 text-[0.92rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)]"
                        />
                      </div>

                      {erroRecuperacao ? (
                        <p className="font-agrave m-0 rounded-[12px] border border-[var(--accent-tint)] bg-[var(--accent-soft)] px-3 py-2 text-[0.82rem] text-[var(--accent-deep)]">
                          {erroRecuperacao}
                        </p>
                      ) : null}

                      <button
                        type="submit"
                        disabled={processandoRecuperacao}
                        className="btn-sso btn-sso-accent w-full"
                      >
                        <span className="font-outfit fw-600 text-[0.96rem]">
                          {processandoRecuperacao ? "Buscando pergunta..." : "Continuar"}
                        </span>
                        <ChevronRight size={15} className="sso-chevron" />
                      </button>
                    </form>
                  ) : (
                    <form
                      onSubmit={(e) => void redefinirSenha(e)}
                      noValidate
                      className="flex flex-col gap-3.5"
                    >
                      <div className="rounded-[15px] border border-[var(--accent-tint)] bg-[var(--accent-soft)] p-3.5">
                        <div className="mb-1 flex items-center justify-between gap-2">
                          <span className="font-bogle text-[0.66rem] tracking-[0.12em] text-[var(--accent-deep)]">
                            PERGUNTA SECRETA DE {emailRecuperacao.toUpperCase()}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setPerguntaCarregada(null);
                              setRespostaSecreta("");
                              setErroRecuperacao("");
                            }}
                            className="font-outfit fw-500 text-[0.75rem] text-[var(--accent)] hover:underline"
                          >
                            Trocar e-mail
                          </button>
                        </div>
                        <p className="font-outfit fw-600 m-0 text-[0.93rem] text-[var(--text-strong)]">
                          {perguntaCarregada}
                        </p>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="respostaRecuperacaoInput"
                          className="font-outfit fw-600 text-[0.84rem] text-[var(--text-strong)]"
                        >
                          Sua resposta secreta
                        </label>
                        <input
                          id="respostaRecuperacaoInput"
                          type="text"
                          value={respostaSecreta}
                          onChange={(e) => {
                            setRespostaSecreta(e.target.value);
                            setErroRecuperacao("");
                          }}
                          placeholder="Digite a resposta cadastrada"
                          className="font-outfit h-11 w-full rounded-[14px] border border-[var(--g-75)] bg-[var(--w-100)] px-3.5 text-[0.92rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)]"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="novaSenhaRecuperacaoInput"
                          className="font-outfit fw-600 text-[0.84rem] text-[var(--text-strong)]"
                        >
                          Nova senha (mínimo 6 caracteres)
                        </label>
                        <div className="relative">
                          <input
                            id="novaSenhaRecuperacaoInput"
                            type={mostrarNovaSenha ? "text" : "password"}
                            value={novaSenha}
                            onChange={(e) => {
                              setNovaSenha(e.target.value);
                              setErroRecuperacao("");
                            }}
                            placeholder="Crie uma nova senha"
                            className="font-outfit h-11 w-full rounded-[14px] border border-[var(--g-75)] bg-[var(--w-100)] pr-11 pl-3.5 text-[0.92rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)]"
                          />
                          <button
                            type="button"
                            onClick={() => setMostrarNovaSenha((v) => !v)}
                            aria-label={mostrarNovaSenha ? "Ocultar nova senha" : "Mostrar nova senha"}
                            className="absolute top-1/2 right-2.5 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-[var(--text-muted)] hover:bg-[var(--w-94)] hover:text-[var(--text-strong)]"
                          >
                            {mostrarNovaSenha ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="confirmarNovaSenhaInput"
                          className="font-outfit fw-600 text-[0.84rem] text-[var(--text-strong)]"
                        >
                          Confirmar nova senha
                        </label>
                        <input
                          id="confirmarNovaSenhaInput"
                          type={mostrarNovaSenha ? "text" : "password"}
                          value={confirmarNovaSenha}
                          onChange={(e) => {
                            setConfirmarNovaSenha(e.target.value);
                            setErroRecuperacao("");
                          }}
                          placeholder="Repita a nova senha"
                          className="font-outfit h-11 w-full rounded-[14px] border border-[var(--g-75)] bg-[var(--w-100)] px-3.5 text-[0.92rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)]"
                        />
                      </div>

                      {erroRecuperacao ? (
                        <p className="font-agrave m-0 rounded-[12px] border border-[var(--accent-tint)] bg-[var(--accent-soft)] px-3 py-2 text-[0.82rem] text-[var(--accent-deep)]">
                          {erroRecuperacao}
                        </p>
                      ) : null}

                      <button
                        type="submit"
                        disabled={processandoRecuperacao}
                        className="btn-sso btn-sso-accent mt-1 w-full"
                      >
                        <span className="font-outfit fw-600 text-[0.96rem]">
                          {processandoRecuperacao ? "Salvando nova senha..." : "Redefinir senha"}
                        </span>
                        <ChevronRight size={15} className="sso-chevron" />
                      </button>
                    </form>
                  )}
                </motion.div>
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
                    Entrando na sua conta
                  </h2>
                  <p className="font-agrave m-0 text-[0.9rem] text-[var(--text-muted)]">
                    Validando suas credenciais e sincronizando sua agenda...
                  </p>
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
                    Sessão iniciada com sucesso
                  </h2>
                  <p className="font-agrave m-0 mb-5 text-[0.9rem] text-[var(--text-muted)]">
                    Tudo pronto. Sua agenda, compromissos e subtarefas estão carregados.
                  </p>

                  <div className="mb-4.5 flex w-full items-center gap-3 rounded-[16px] border border-[var(--g-80)] bg-[var(--w-94)] px-3.5 py-3 text-left">
                    <AvatarUsuario
                      nome={usuario.nome}
                      iniciais={usuario.iniciais}
                      urlAvatar={usuario.url_avatar}
                      tema={usuario.tema_avatar}
                      tamanho="pq"
                    />
                    <div className="min-w-0 flex-1 leading-tight">
                      <strong className="font-outfit fw-600 block truncate text-[0.92rem] text-[var(--text-strong)]">
                        {usuario.nome}
                      </strong>
                      <span className="font-agrave block truncate text-[0.8rem] text-[var(--text-muted)]">
                        {usuario.email}
                      </span>
                    </div>
                    <span className="font-outfit fw-600 rounded-full border border-[var(--accent-tint)] bg-[var(--accent-soft)] px-2.5 py-1 text-[0.72rem] text-[var(--accent)]">
                      Ativa
                    </span>
                  </div>

                  <div className="flex w-full flex-col gap-3">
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
                        setEtapa("padrao");
                      }}
                      className="font-outfit fw-500 px-3 py-1.5 text-[0.85rem] text-[var(--text-muted)] hover:text-[var(--accent)]"
                    >
                      Entrar com outra conta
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
                Acesso protegido com senha criptografada e pergunta secreta de recuperação.
              </span>
            </div>

            <button
              type="button"
              onClick={() => setAjudaAberta(true)}
              className="font-outfit fw-500 text-[0.82rem] text-[var(--accent)] hover:underline hover:underline-offset-4"
            >
              Precisa de ajuda para entrar?
            </button>
          </div>
        </div>
      </main>

      <NavegacaoPublicaMobile aoClicarAjuda={() => setAjudaAberta(true)} />

      <GavetaResponsiva
        aberto={ajudaAberta}
        aoFechar={() => setAjudaAberta(false)}
        kicker="AJUDA · ACESSO"
        titulo="Como entrar ou recuperar sua senha"
        descricao="Entre usando o e-mail e senha criados no cadastro. Caso esqueça sua senha, clique em 'Esqueci minha senha', informe seu e-mail e responda à pergunta secreta para definir uma nova senha imediatamente."
      >
        <button
          type="button"
          onClick={() => setAjudaAberta(false)}
          className="btn-sso btn-sso-accent w-full"
        >
          <span className="font-outfit fw-600">Entendi</span>
        </button>
      </GavetaResponsiva>
    </div>
  );
}
