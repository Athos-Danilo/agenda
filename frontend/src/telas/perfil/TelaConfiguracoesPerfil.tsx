import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";

import { apiAuth, apiPerfil, apiTarefas, ErroApi } from "../../biblioteca/api";
import { obterDataHojeIso } from "../../biblioteca/datas";
import { prepararAvatarParaEnvio } from "../../biblioteca/imagem";
import { tocarSomNotificacao } from "../../biblioteca/som";
import { MolduraApp } from "../../componentes/layout/MolduraApp";
import { AvatarUsuario } from "../../componentes/ui/AvatarUsuario";
import { GavetaResponsiva } from "../../componentes/ui/GavetaResponsiva";
import { Interruptor } from "../../componentes/ui/Interruptor";
import { SeletorPersonalizado } from "../../componentes/ui/SeletorPersonalizado";
import { NumeroAnimado } from "../../componentes/ui/TextoAnimado";
import { usarInterface } from "../../estados/usarInterface";
import { PREFERENCIAS_PADRAO, usarSessao } from "../../estados/usarSessao";
import type { InicioSemana, PreferenciasUsuario, TemaAvatar } from "../../tipos/dominio";

const TEMAS_AVATAR: Array<{ id: TemaAvatar; nome: string; cor: string }> = [
  { id: "sapphire", nome: "Menta Oficial", cor: "#0d9488" },
  { id: "graphite", nome: "Grafite Minimal", cor: "#5c5c68" },
  { id: "silver", nome: "Prata Claro", cor: "#dfdfe6" },
  { id: "soft-blue", nome: "Menta Suave", cor: "#cae7e5" },
];

export function TelaConfiguracoesPerfil() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    usuario,
    preferencias,
    tokenRefresh,
    atualizarUsuario,
    atualizarPreferencias,
    encerrarSessaoLocal,
  } = usarSessao();
  const { aplicarPreferenciasIniciais } = usarInterface();

  const { data: perfilCompleto, isLoading } = useQuery({
    queryKey: ["perfil"],
    queryFn: () => apiPerfil.obter(),
  });

  // Dados de identidade
  const [nome, setNome] = useState(usuario?.nome ?? "");
  const [email, setEmail] = useState(usuario?.email ?? "");
  const [foco, setFoco] = useState(usuario?.foco ?? "Trabalho e Projetos");
  const [bio, setBio] = useState(usuario?.bio ?? "");
  const [temaAvatar, setTemaAvatar] = useState<TemaAvatar>(usuario?.tema_avatar ?? "sapphire");

  // Seguranca: alteracao de senha e pergunta secreta
  const [senhaAtualAlteracao, setSenhaAtualAlteracao] = useState("");
  const [novaSenhaAlteracao, setNovaSenhaAlteracao] = useState("");
  const [confirmarNovaSenhaAlteracao, setConfirmarNovaSenhaAlteracao] = useState("");
  const [salvandoSenha, setSalvandoSenha] = useState(false);

  const [senhaAtualPergunta, setSenhaAtualPergunta] = useState("");
  const [novaPerguntaSecreta, setNovaPerguntaSecreta] = useState(usuario?.pergunta_secreta ?? "");
  const [novaRespostaSecreta, setNovaRespostaSecreta] = useState("");
  const [salvandoPergunta, setSalvandoPergunta] = useState(false);

  // Preferencias e notificacoes
  const [prefs, setPrefs] = useState<PreferenciasUsuario>(preferencias || PREFERENCIAS_PADRAO);

  const [salvando, setSalvando] = useState(false);
  const [enviandoFoto, setEnviandoFoto] = useState(false);
  const [restaurandoExemplos, setRestaurandoExemplos] = useState(false);
  const [modalExcluirAberto, setModalExcluirAberto] = useState(false);
  const [confirmacaoTexto, setConfirmacaoTexto] = useState("");
  const [erroConfirmacao, setErroConfirmacao] = useState(false);

  useEffect(() => {
    if (perfilCompleto) {
      setNome(perfilCompleto.usuario.nome);
      setEmail(perfilCompleto.usuario.email);
      setFoco(perfilCompleto.usuario.foco);
      setBio(perfilCompleto.usuario.bio);
      setTemaAvatar(perfilCompleto.usuario.tema_avatar);
      setNovaPerguntaSecreta(perfilCompleto.usuario.pergunta_secreta ?? "");
      setPrefs(perfilCompleto.preferencias);
      atualizarUsuario(perfilCompleto.usuario);
      atualizarPreferencias(perfilCompleto.preferencias);
    }
  }, [perfilCompleto, atualizarUsuario, atualizarPreferencias]);

  async function salvarTudo() {
    const nomeLimpo = nome.trim();
    const emailLimpo = email.trim().toLowerCase();
    if (!nomeLimpo) {
      toast.error("Informe um nome para sua conta.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpo)) {
      toast.error("Informe um endereço de e-mail válido.");
      return;
    }

    setSalvando(true);
    try {
      const usuarioAtualizado = await apiPerfil.atualizarPerfil({
        nome: nomeLimpo,
        email: emailLimpo,
        foco,
        bio: bio.trim(),
        tema_avatar: temaAvatar,
      });
      const prefsAtualizadas = await apiPerfil.atualizarPreferencias(prefs);

      atualizarUsuario(usuarioAtualizado);
      atualizarPreferencias(prefsAtualizadas);
      aplicarPreferenciasIniciais(prefsAtualizadas);
      void queryClient.invalidateQueries({ queryKey: ["perfil"] });

      toast.success("Configurações de perfil salvas");
    } catch (erro) {
      toast.error(erro instanceof ErroApi ? erro.message : "Erro ao salvar alterações.");
    } finally {
      setSalvando(false);
    }
  }

  async function tratarAlterarSenha(e: React.FormEvent) {
    e.preventDefault();
    if (!senhaAtualAlteracao) {
      toast.error("Informe sua senha atual.");
      return;
    }
    if (novaSenhaAlteracao.length < 6) {
      toast.error("A nova senha deve ter pelo menos 6 caracteres.");
      return;
    }
    if (novaSenhaAlteracao !== confirmarNovaSenhaAlteracao) {
      toast.error("A confirmação da nova senha não confere.");
      return;
    }

    setSalvandoSenha(true);
    try {
      await apiPerfil.alterarSenha({
        senha_atual: senhaAtualAlteracao,
        nova_senha: novaSenhaAlteracao,
      });
      setSenhaAtualAlteracao("");
      setNovaSenhaAlteracao("");
      setConfirmarNovaSenhaAlteracao("");
      toast.success("Senha atualizada com sucesso");
    } catch (erro) {
      toast.error(erro instanceof ErroApi ? erro.message : "Não foi possível atualizar a senha.");
    } finally {
      setSalvandoSenha(false);
    }
  }

  async function tratarAlterarPerguntaSecreta(e: React.FormEvent) {
    e.preventDefault();
    if (!senhaAtualPergunta) {
      toast.error("Confirme sua senha atual para alterar a pergunta secreta.");
      return;
    }
    if (novaPerguntaSecreta.trim().length < 3) {
      toast.error("A pergunta secreta deve ter pelo menos 3 caracteres.");
      return;
    }
    if (!novaRespostaSecreta.trim()) {
      toast.error("Informe a resposta da nova pergunta secreta.");
      return;
    }

    setSalvandoPergunta(true);
    try {
      const usuarioAtualizado = await apiPerfil.alterarPerguntaSecreta({
        senha_atual: senhaAtualPergunta,
        pergunta_secreta: novaPerguntaSecreta.trim(),
        resposta_secreta: novaRespostaSecreta.trim(),
      });
      atualizarUsuario(usuarioAtualizado);
      setSenhaAtualPergunta("");
      setNovaRespostaSecreta("");
      void queryClient.invalidateQueries({ queryKey: ["perfil"] });
      toast.success("Pergunta secreta atualizada com sucesso");
    } catch (erro) {
      toast.error(
        erro instanceof ErroApi ? erro.message : "Não foi possível atualizar a pergunta secreta."
      );
    } finally {
      setSalvandoPergunta(false);
    }
  }

  async function tratarEnvioFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;
    e.target.value = "";

    setEnviandoFoto(true);
    try {
      const arquivoPreparado = await prepararAvatarParaEnvio(arquivo);
      const { url_avatar } = await apiPerfil.enviarAvatar(arquivoPreparado);
      if (usuario) {
        atualizarUsuario({ ...usuario, url_avatar });
      }
      void queryClient.invalidateQueries({ queryKey: ["perfil"] });
      toast.success("Foto de perfil atualizada");
    } catch (erro) {
      const msg = erro instanceof Error ? erro.message : "Não foi possível enviar a foto.";
      toast.error(msg);
    } finally {
      setEnviandoFoto(false);
    }
  }

  async function removerFotoAvatar() {
    setEnviandoFoto(true);
    try {
      await apiPerfil.removerAvatar();
      if (usuario) {
        atualizarUsuario({ ...usuario, url_avatar: "" });
      }
      void queryClient.invalidateQueries({ queryKey: ["perfil"] });
      toast.success("Avatar voltou a usar suas iniciais");
    } catch (erro) {
      toast.error(erro instanceof ErroApi ? erro.message : "Erro ao remover foto.");
    } finally {
      setEnviandoFoto(false);
    }
  }

  async function copiarEmail() {
    const emailCopia = email.trim() || perfilCompleto?.usuario.email || usuario?.email || "";
    if (!emailCopia) return;
    try {
      await navigator.clipboard.writeText(emailCopia);
      toast.success("E-mail copiado para a área de transferência");
    } catch {
      toast.info(emailCopia);
    }
  }

  async function exportarBackup() {
    try {
      const blob = await apiPerfil.exportarBackupJson();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `tarefas-backup-${obterDataHojeIso()}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success("Backup JSON baixado com sucesso");
    } catch (erro) {
      toast.error(erro instanceof ErroApi ? erro.message : "Erro ao exportar tarefas.");
    }
  }

  async function restaurarTarefasExemplo() {
    const hoje = obterDataHojeIso();
    setRestaurandoExemplos(true);
    try {
      await apiTarefas.criar({
        titulo: "Revisão matinal da agenda",
        descricao: "Confirmar compromissos e horários do dia",
        data_agendada: hoje,
        horario: "08:30",
        duracao: "1h",
        concluida: true,
        subtarefas: [],
      });
      await apiTarefas.criar({
        titulo: "Lançamento da versão 2.0",
        descricao: "Entrega composta por 3 etapas conectadas",
        data_agendada: hoje,
        horario: "10:00",
        duracao: "2h",
        subtarefas: [
          { titulo: "Validar fluxo de acesso e segurança da conta", concluida: false },
          { titulo: "Testar layout responsivo no celular", concluida: false },
          { titulo: "Publicar notas da versão", concluida: false },
        ],
      });
      await apiTarefas.criar({
        titulo: "Pausa para almoço e descanso",
        descricao: "Intervalo para recarregar as energias",
        data_agendada: hoje,
        horario: "12:00",
        duracao: "1h 30m",
        subtarefas: [],
      });
      await apiTarefas.criar({
        titulo: "Estruturar módulo de tarefas compostas",
        descricao: "Hierarquia de subtarefas e cálculo automático de progresso",
        data_agendada: hoje,
        horario: "14:30",
        duracao: "1h 30m",
        subtarefas: [
          { titulo: "Definir modelo de árvore de tarefas", concluida: true },
          { titulo: "Integrar barra de progresso na linha do tempo", concluida: false },
        ],
      });
      await apiTarefas.criar({
        titulo: "Leitura e revisão leve da semana",
        descricao: "Preparar entregas para a próxima semana",
        data_agendada: hoje,
        horario: "17:30",
        duracao: "45min",
        subtarefas: [],
      });

      void queryClient.invalidateQueries({ queryKey: ["agenda-dia"] });
      void queryClient.invalidateQueries({ queryKey: ["agenda-calendario"] });
      void queryClient.invalidateQueries({ queryKey: ["tarefas-gestao"] });
      void queryClient.invalidateQueries({ queryKey: ["perfil"] });

      toast.success("Tarefas de exemplo adicionadas para hoje");
    } catch (erro) {
      toast.error(erro instanceof ErroApi ? erro.message : "Erro ao restaurar exemplos.");
    } finally {
      setRestaurandoExemplos(false);
    }
  }

  async function encerrarSessao() {
    try {
      await apiAuth.sair(tokenRefresh);
    } catch {
      // encerra localmente mesmo sem rede
    }
    encerrarSessaoLocal();
    navigate("/login");
  }

  async function confirmarExclusaoConta() {
    if (confirmacaoTexto.trim() !== "APAGAR") {
      setErroConfirmacao(true);
      return;
    }
    try {
      await apiPerfil.apagarConta(confirmacaoTexto.trim());
      encerrarSessaoLocal();
      toast.success("Conta apagada permanentemente");
      navigate("/");
    } catch (erro) {
      toast.error(erro instanceof ErroApi ? erro.message : "Não foi possível apagar a conta.");
    }
  }

  const usuarioAtual = perfilCompleto?.usuario ?? usuario;
  const estatisticas = perfilCompleto?.estatisticas ?? {
    total_tarefas: 0,
    compostas: 0,
    concluidas: 0,
  };

  return (
    <MolduraApp
      etiquetaMobile="Perfil"
      cabecalhoDireitaMobile={
        <Link
          to="/agenda"
          className="rounded-full border border-[var(--g-80)] bg-[var(--w-94)] px-3 py-1 text-[0.74rem] font-semibold text-[var(--text-strong)]"
        >
          Agenda
        </Link>
      }
    >
      <main className="painel-flutuante" aria-label="Configurações de perfil e conta">
        <header className="flex flex-wrap items-center justify-between gap-3.5 border-b border-[var(--g-88)] px-4 pt-4 pb-3.5 md:px-6 md:pt-4.5">
          <div>
            <span className="font-bogle mb-0.5 block text-[0.68rem] tracking-[0.12em] text-[var(--accent)]">
              CONTA, NOTIFICAÇÕES E PRIVACIDADE
            </span>
            <h1 className="font-outfit fw-600 m-0 text-[1.35rem] leading-[1.2] tracking-[-0.02em] text-[var(--text-strong)]">
              Configurações de Perfil
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link to="/agenda" className="pill-btn pill-btn-soft hidden sm:inline-flex">
              Voltar à Agenda
            </Link>
            <button
              type="button"
              onClick={() => void salvarTudo()}
              disabled={salvando}
              className="pill-btn pill-btn-primary"
            >
              {salvando ? "Salvando..." : "Salvar alterações"}
            </button>

            <div
              className="hidden md:inline-flex h-9 items-center gap-2 rounded-full border border-[var(--g-84)] bg-[var(--w-96)] pr-3.5 pl-1"
              aria-label="Usuário conectado"
            >
              <AvatarUsuario
                nome={nome || usuarioAtual?.nome || "Usuário"}
                iniciais={usuarioAtual?.iniciais ?? "US"}
                urlAvatar={usuarioAtual?.url_avatar}
                tema={temaAvatar}
                tamanho="pp"
              />
              <span className="font-outfit fw-500 max-w-[150px] truncate text-[0.82rem] text-[var(--text-strong)]">
                {nome || usuarioAtual?.nome}
              </span>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-3.5 md:px-6 md:py-4">
          {isLoading && !usuarioAtual ? (
            <div className="flex flex-col gap-3">
              <div className="skeleton-bloco h-52 w-full" />
              <div className="skeleton-bloco h-52 w-full" />
            </div>
          ) : (
            <div className="grid grid-cols-1 items-start gap-3.5 lg:grid-cols-2">
              <div className="flex min-w-0 flex-col gap-3.5">
                {/* Cartao 1: Identidade e Foto */}
                <section className="flex flex-col gap-3 rounded-[18px] border border-[var(--g-84)] bg-[var(--w-98)] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="font-bogle mb-0.5 block text-[0.65rem] tracking-[0.12em] text-[var(--accent)]">
                        MEU PERFIL
                      </span>
                      <h2 className="font-outfit fw-600 m-0 text-[1.06rem] text-[var(--text-strong)]">
                        Foto e Dados da Conta
                      </h2>
                    </div>
                    <span className="font-outfit fw-600 inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-tint)] bg-[var(--accent-soft)] px-2.5 py-1 text-[0.73rem] text-[var(--accent-deep)]">
                      <span className="h-[7px] w-[7px] rounded-full bg-[var(--accent)]" />
                      Conta Ativa
                    </span>
                  </div>

                  {/* Editor de foto */}
                  <div className="flex flex-wrap items-center gap-4.5 rounded-[15px] border border-[var(--g-84)] bg-[var(--w-100)] p-3.5">
                    <AvatarUsuario
                      nome={nome || "Usuário"}
                      iniciais={usuarioAtual?.iniciais ?? "US"}
                      urlAvatar={usuarioAtual?.url_avatar}
                      tema={temaAvatar}
                      tamanho="gg"
                    />

                    <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <label
                          htmlFor="avatarFileInput"
                          className="pill-btn pill-btn-soft pill-btn-sm cursor-pointer"
                        >
                          {enviandoFoto ? "Enviando..." : "Enviar foto"}
                        </label>
                        <input
                          id="avatarFileInput"
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={(e) => void tratarEnvioFoto(e)}
                          hidden
                        />
                        {usuarioAtual?.url_avatar ? (
                          <button
                            type="button"
                            onClick={() => void removerFotoAvatar()}
                            disabled={enviandoFoto}
                            className="pill-btn pill-btn-soft pill-btn-sm"
                          >
                            Usar iniciais
                          </button>
                        ) : null}
                      </div>

                      <div
                        className="flex flex-wrap items-center gap-2"
                        role="group"
                        aria-label="Estilos rápidos de avatar"
                      >
                        <span className="font-outfit text-[0.76rem] text-[var(--text-subtle)]">
                          Avatar rápido:
                        </span>
                        {TEMAS_AVATAR.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setTemaAvatar(t.id)}
                            aria-label={t.nome}
                            title={t.nome}
                            style={{ backgroundColor: t.cor }}
                            className={`h-[22px] w-[22px] rounded-full border-2 border-[var(--w-100)] transition-transform hover:scale-108 ${
                              temaAvatar === t.id
                                ? "shadow-[0_0_0_2px_var(--accent)]"
                                : "shadow-[0_0_0_1px_var(--g-75)]"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="profileNameInput"
                        className="font-outfit fw-600 text-[0.81rem] text-[var(--text-strong)]"
                      >
                        Nome da conta
                      </label>
                      <input
                        id="profileNameInput"
                        type="text"
                        maxLength={80}
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        placeholder="Seu nome completo"
                        className="font-outfit h-10 w-full rounded-[12px] border border-[var(--g-80)] bg-[var(--w-100)] px-3 text-[0.86rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)]"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="profileFocusSelect"
                        className="font-outfit fw-600 text-[0.81rem] text-[var(--text-strong)]"
                      >
                        Foco de produtividade
                      </label>
                      <SeletorPersonalizado
                        id="profileFocusSelect"
                        variante="campo"
                        valor={foco}
                        aoAlterar={setFoco}
                        opcoes={[
                          { valor: "Trabalho e Projetos", rotulo: "Trabalho e Projetos" },
                          { valor: "Pessoal e Rotina", rotulo: "Pessoal e Rotina" },
                          { valor: "Estudos e Metas", rotulo: "Estudos e Metas" },
                          { valor: "Equipe e Liderança", rotulo: "Equipe e Liderança" },
                        ]}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="profileEmailInput"
                      className="font-outfit fw-600 text-[0.81rem] text-[var(--text-strong)]"
                    >
                      E-mail da conta
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        id="profileEmailInput"
                        type="email"
                        maxLength={255}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="voce@exemplo.com"
                        className="font-outfit h-10 min-w-[200px] flex-1 rounded-[12px] border border-[var(--g-80)] bg-[var(--w-100)] px-3 text-[0.86rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)]"
                      />
                      <button
                        type="button"
                        onClick={() => void copiarEmail()}
                        className="pill-btn pill-btn-soft pill-btn-sm"
                      >
                        <Copy size={13} />
                        <span>Copiar</span>
                      </button>
                    </div>
                    <span className="font-agrave is-italic text-[0.76rem] text-[var(--text-subtle)]">
                      Este endereço é usado no login e na recuperação por pergunta secreta.
                    </span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="profileBioInput"
                      className="font-outfit fw-600 text-[0.81rem] text-[var(--text-strong)]"
                    >
                      Nota pessoal ou objetivo semanal
                    </label>
                    <input
                      id="profileBioInput"
                      type="text"
                      maxLength={140}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Ex: Focar nas entregas compostas no período da manhã"
                      className="font-agrave h-10 w-full rounded-[12px] border border-[var(--g-80)] bg-[var(--w-100)] px-3 text-[0.86rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)]"
                    />
                  </div>
                </section>

                {/* Cartao 1b: Seguranca da Conta */}
                <section className="flex flex-col gap-3 rounded-[18px] border border-[var(--g-84)] bg-[var(--w-98)] p-4">
                  <div>
                    <span className="font-bogle mb-0.5 block text-[0.65rem] tracking-[0.12em] text-[var(--accent)]">
                      SEGURANÇA DA CONTA
                    </span>
                    <h2 className="font-outfit fw-600 m-0 text-[1.06rem] text-[var(--text-strong)]">
                      Senha e Pergunta Secreta
                    </h2>
                  </div>

                  <form
                    onSubmit={(e) => void tratarAlterarSenha(e)}
                    noValidate
                    className="flex flex-col gap-3 rounded-[15px] border border-[var(--g-84)] bg-[var(--w-100)] p-3.5"
                  >
                    <strong className="font-outfit fw-600 text-[0.88rem] text-[var(--text-strong)]">
                      Alterar senha de acesso
                    </strong>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor="secSenhaAtualInput"
                          className="font-outfit fw-500 text-[0.77rem] text-[var(--text-body)]"
                        >
                          Senha atual
                        </label>
                        <input
                          id="secSenhaAtualInput"
                          type="password"
                          value={senhaAtualAlteracao}
                          onChange={(e) => setSenhaAtualAlteracao(e.target.value)}
                          placeholder="Sua senha atual"
                          className="font-outfit h-9.5 w-full rounded-[11px] border border-[var(--g-80)] bg-[var(--w-98)] px-3 text-[0.84rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)]"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor="secNovaSenhaInput"
                          className="font-outfit fw-500 text-[0.77rem] text-[var(--text-body)]"
                        >
                          Nova senha
                        </label>
                        <input
                          id="secNovaSenhaInput"
                          type="password"
                          value={novaSenhaAlteracao}
                          onChange={(e) => setNovaSenhaAlteracao(e.target.value)}
                          placeholder="Mínimo 6 caracteres"
                          className="font-outfit h-9.5 w-full rounded-[11px] border border-[var(--g-80)] bg-[var(--w-98)] px-3 text-[0.84rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)]"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor="secConfirmarSenhaInput"
                          className="font-outfit fw-500 text-[0.77rem] text-[var(--text-body)]"
                        >
                          Confirmar nova senha
                        </label>
                        <input
                          id="secConfirmarSenhaInput"
                          type="password"
                          value={confirmarNovaSenhaAlteracao}
                          onChange={(e) => setConfirmarNovaSenhaAlteracao(e.target.value)}
                          placeholder="Repita a nova senha"
                          className="font-outfit h-9.5 w-full rounded-[11px] border border-[var(--g-80)] bg-[var(--w-98)] px-3 text-[0.84rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)]"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={salvandoSenha}
                        className="pill-btn pill-btn-soft pill-btn-sm"
                      >
                        {salvandoSenha ? "Atualizando..." : "Atualizar senha"}
                      </button>
                    </div>
                  </form>

                  <form
                    onSubmit={(e) => void tratarAlterarPerguntaSecreta(e)}
                    noValidate
                    className="flex flex-col gap-3 rounded-[15px] border border-[var(--g-84)] bg-[var(--w-100)] p-3.5"
                  >
                    <div>
                      <strong className="font-outfit fw-600 block text-[0.88rem] text-[var(--text-strong)]">
                        Pergunta secreta para recuperação
                      </strong>
                      <span className="font-agrave is-italic text-[0.77rem] text-[var(--text-subtle)]">
                        Atual: {usuarioAtual?.pergunta_secreta || "Nenhuma pergunta definida"}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <div className="flex flex-col gap-1 sm:col-span-2">
                        <label
                          htmlFor="secPerguntaInput"
                          className="font-outfit fw-500 text-[0.77rem] text-[var(--text-body)]"
                        >
                          Pergunta secreta
                        </label>
                        <input
                          id="secPerguntaInput"
                          type="text"
                          maxLength={200}
                          value={novaPerguntaSecreta}
                          onChange={(e) => setNovaPerguntaSecreta(e.target.value)}
                          placeholder="Ex: Qual o nome do seu primeiro animal de estimação?"
                          className="font-outfit h-9.5 w-full rounded-[11px] border border-[var(--g-80)] bg-[var(--w-98)] px-3 text-[0.84rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)]"
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor="secRespostaInput"
                          className="font-outfit fw-500 text-[0.77rem] text-[var(--text-body)]"
                        >
                          Nova resposta secreta
                        </label>
                        <input
                          id="secRespostaInput"
                          type="text"
                          maxLength={200}
                          value={novaRespostaSecreta}
                          onChange={(e) => setNovaRespostaSecreta(e.target.value)}
                          placeholder="Digite a nova resposta"
                          className="font-outfit h-9.5 w-full rounded-[11px] border border-[var(--g-80)] bg-[var(--w-98)] px-3 text-[0.84rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)]"
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor="secSenhaPerguntaInput"
                          className="font-outfit fw-500 text-[0.77rem] text-[var(--text-body)]"
                        >
                          Confirme sua senha atual
                        </label>
                        <input
                          id="secSenhaPerguntaInput"
                          type="password"
                          value={senhaAtualPergunta}
                          onChange={(e) => setSenhaAtualPergunta(e.target.value)}
                          placeholder="Senha atual para confirmar"
                          className="font-outfit h-9.5 w-full rounded-[11px] border border-[var(--g-80)] bg-[var(--w-98)] px-3 text-[0.84rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)]"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={salvandoPergunta}
                        className="pill-btn pill-btn-soft pill-btn-sm"
                      >
                        {salvandoPergunta ? "Atualizando..." : "Atualizar pergunta secreta"}
                      </button>
                    </div>
                  </form>
                </section>

                {/* Cartao 4: Sessao e Exclusao */}
                <section className="flex flex-col gap-3 rounded-[18px] border border-[var(--g-75)] bg-[var(--w-96)] p-4">
                  <div>
                    <span className="font-bogle mb-0.5 block text-[0.65rem] tracking-[0.12em] text-[var(--accent)]">
                      SESSÃO E EXCLUSÃO
                    </span>
                    <h2 className="font-outfit fw-600 m-0 text-[1.06rem] text-[var(--text-strong)]">
                      Gerenciar ou Apagar Conta
                    </h2>
                  </div>

                  <p className="font-agrave m-0 text-[0.83rem] leading-[1.45] text-[var(--text-body)]">
                    Ao apagar sua conta, removemos de forma permanente seu acesso, foto de perfil,
                    tarefas, subtarefas compostas, logs e preferências salvas.
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <button
                      type="button"
                      onClick={() => void encerrarSessao()}
                      className="pill-btn pill-btn-soft pill-btn-sm"
                    >
                      Encerrar sessão atual
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setConfirmacaoTexto("");
                        setErroConfirmacao(false);
                        setModalExcluirAberto(true);
                      }}
                      className="pill-btn pill-btn-danger pill-btn-sm"
                    >
                      Apagar minha conta
                    </button>
                  </div>
                </section>
              </div>

              {/* Coluna Direita: Resumo, Preferencias e Backup */}
              <div className="flex min-w-0 flex-col gap-3.5">
                <div className="flex flex-col gap-3 rounded-[18px] border border-[var(--g-84)] bg-[var(--w-98)] p-4">
                  <span className="font-bogle text-[0.65rem] tracking-[0.12em] text-[var(--accent)]">
                    CARTÃO DO PERFIL
                  </span>

                  <div className="flex items-center gap-3">
                    <AvatarUsuario
                      nome={nome || "Usuário"}
                      iniciais={usuarioAtual?.iniciais ?? "US"}
                      urlAvatar={usuarioAtual?.url_avatar}
                      tema={temaAvatar}
                      tamanho="md"
                    />
                    <div className="flex min-w-0 flex-col">
                      <strong className="font-outfit fw-600 truncate text-[0.98rem] text-[var(--text-strong)]">
                        {nome || usuarioAtual?.nome}
                      </strong>
                      <span className="font-outfit truncate text-[0.77rem] text-[var(--text-subtle)]">
                        {email || usuarioAtual?.email}
                      </span>
                      <span className="font-outfit fw-600 mt-1 inline-block w-fit rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[0.69rem] text-[var(--accent)]">
                        {foco}
                      </span>
                    </div>
                  </div>

                  <p className="font-agrave is-italic m-0 rounded-[12px] border border-[var(--g-88)] bg-[var(--w-100)] px-3 py-2 text-[0.81rem] text-[var(--text-muted)]">
                    {bio.trim() || "Organizando entregas compostas e compromissos diários."}
                  </p>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="flex flex-col gap-0.5 rounded-[12px] border border-[var(--g-84)] bg-[var(--w-100)] px-1.5 py-2 text-center">
                      <strong className="font-bogle text-[1.1rem] leading-none text-[var(--text-strong)]">
                        <NumeroAnimado valor={estatisticas.total_tarefas} />
                      </strong>
                      <span className="text-[0.7rem] text-[var(--text-subtle)]">Tarefas</span>
                    </div>
                    <div className="flex flex-col gap-0.5 rounded-[12px] border border-[var(--g-84)] bg-[var(--w-100)] px-1.5 py-2 text-center">
                      <strong className="font-bogle text-[1.1rem] leading-none text-[var(--text-strong)]">
                        <NumeroAnimado valor={estatisticas.compostas} />
                      </strong>
                      <span className="text-[0.7rem] text-[var(--text-subtle)]">Compostas</span>
                    </div>
                    <div className="flex flex-col gap-0.5 rounded-[12px] border border-[var(--g-84)] bg-[var(--w-100)] px-1.5 py-2 text-center">
                      <strong className="font-bogle text-[1.1rem] leading-none text-[var(--text-strong)]">
                        <NumeroAnimado valor={estatisticas.concluidas} />
                      </strong>
                      <span className="text-[0.7rem] text-[var(--text-subtle)]">Concluídas</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => void salvarTudo()}
                    disabled={salvando}
                    className="pill-btn pill-btn-primary pill-btn-full"
                  >
                    {salvando ? "Salvando..." : "Salvar configurações"}
                  </button>
                </div>

                {/* Cartao 2: Notificacoes */}
                <section className="flex flex-col gap-3 rounded-[18px] border border-[var(--g-84)] bg-[var(--w-98)] p-4">
                  <div>
                    <span className="font-bogle mb-0.5 block text-[0.65rem] tracking-[0.12em] text-[var(--accent)]">
                      LEMBRETES E ALERTAS
                    </span>
                    <h2 className="font-outfit fw-600 m-0 text-[1.06rem] text-[var(--text-strong)]">
                      Notificações
                    </h2>
                  </div>

                  <div className="flex flex-col gap-2">
                    {[
                      {
                        id: "notifUrgentToggle",
                        campo: "notificar_lembretes" as const,
                        titulo: "Alertas antes do horário das tarefas",
                        desc: "Notifica na tela e emite som antes do horário agendado na linha do tempo.",
                      },
                      {
                        id: "notifDndToggle",
                        campo: "modo_nao_perturbe" as const,
                        titulo: "Modo Não Perturbe noturno (22:00 às 07:00)",
                        desc: "Pausa notificações sonoras e visuais durante o período de descanso.",
                      },
                    ].map((sw) => (
                      <div
                        key={sw.id}
                        className="flex items-center justify-between gap-3 rounded-[14px] border border-[var(--g-84)] bg-[var(--w-100)] px-3.5 py-2.5"
                      >
                        <div>
                          <strong className="font-outfit fw-600 block text-[0.83rem] text-[var(--text-strong)]">
                            {sw.titulo}
                          </strong>
                          <p className="font-agrave is-italic m-0 mt-0.5 text-[0.75rem] text-[var(--text-subtle)]">
                            {sw.desc}
                          </p>
                        </div>
                        <Interruptor
                          id={sw.id}
                          marcado={prefs[sw.campo]}
                          aoAlternar={(v) => setPrefs((p) => ({ ...p, [sw.campo]: v }))}
                          rotuloAria={sw.titulo}
                        />
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="notifLeadSelect"
                        className="font-outfit fw-600 text-[0.8rem] text-[var(--text-strong)]"
                      >
                        Antecedência padrão dos avisos
                      </label>
                      <SeletorPersonalizado
                        id="notifLeadSelect"
                        variante="campo"
                        valor={String(prefs.antecedencia_minutos)}
                        aoAlterar={(v) =>
                          setPrefs((p) => ({
                            ...p,
                            antecedencia_minutos: Number(v),
                          }))
                        }
                        opcoes={[
                          { valor: "0", rotulo: "No horário exato" },
                          { valor: "10", rotulo: "10 minutos antes" },
                          { valor: "15", rotulo: "15 minutos antes" },
                          { valor: "30", rotulo: "30 minutos antes" },
                          { valor: "60", rotulo: "1 hora antes" },
                        ]}
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="notifSoundSelect"
                        className="font-outfit fw-600 text-[0.8rem] text-[var(--text-strong)]"
                      >
                        Som das notificações
                      </label>
                      <SeletorPersonalizado
                        id="notifSoundSelect"
                        variante="campo"
                        valor={prefs.som_notificacao}
                        aoAlterar={(som) => {
                          setPrefs((p) => ({ ...p, som_notificacao: som }));
                          tocarSomNotificacao(som);
                        }}
                        opcoes={[
                          { valor: "suave", rotulo: "Pulso suave (Minimal)" },
                          { valor: "cristal", rotulo: "Acorde discreto" },
                          { valor: "silencioso", rotulo: "Somente banner visual" },
                        ]}
                      />
                    </div>
                  </div>
                </section>

                {/* Cartao 3: Preferencias do Sistema */}
                <section className="flex flex-col gap-3 rounded-[18px] border border-[var(--g-84)] bg-[var(--w-98)] p-4">
                  <div>
                    <span className="font-bogle mb-0.5 block text-[0.65rem] tracking-[0.12em] text-[var(--accent)]">
                      EXPERIÊNCIA DA AGENDA
                    </span>
                    <h2 className="font-outfit fw-600 m-0 text-[1.06rem] text-[var(--text-strong)]">
                      Preferências do Sistema
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="prefDefaultViewSelect"
                        className="font-outfit fw-600 text-[0.8rem] text-[var(--text-strong)]"
                      >
                        Tela inicial ao entrar
                      </label>
                      <SeletorPersonalizado
                        id="prefDefaultViewSelect"
                        variante="campo"
                        valor={prefs.tela_inicial}
                        aoAlterar={(v) => setPrefs((p) => ({ ...p, tela_inicial: v }))}
                        opcoes={[
                          { valor: "Agenda por Horários", rotulo: "Agenda por Horários" },
                          { valor: "Lista Geral", rotulo: "Lista Geral" },
                        ]}
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="prefWeekStartSelect"
                        className="font-outfit fw-600 text-[0.8rem] text-[var(--text-strong)]"
                      >
                        Início da semana
                      </label>
                      <SeletorPersonalizado
                        id="prefWeekStartSelect"
                        variante="campo"
                        valor={prefs.inicio_semana}
                        aoAlterar={(v) =>
                          setPrefs((p) => ({
                            ...p,
                            inicio_semana: v as InicioSemana,
                          }))
                        }
                        opcoes={[
                          { valor: "segunda", rotulo: "Segunda-feira" },
                          { valor: "domingo", rotulo: "Domingo" },
                        ]}
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="prefDurationSelect"
                        className="font-outfit fw-600 text-[0.8rem] text-[var(--text-strong)]"
                      >
                        Duração padrão ao criar
                      </label>
                      <SeletorPersonalizado
                        id="prefDurationSelect"
                        variante="campo"
                        valor={prefs.duracao_padrao}
                        aoAlterar={(v) => setPrefs((p) => ({ ...p, duracao_padrao: v }))}
                        opcoes={[
                          { valor: "30min", rotulo: "30 minutos" },
                          { valor: "45min", rotulo: "45 minutos" },
                          { valor: "1h", rotulo: "1 hora" },
                          { valor: "1h 30m", rotulo: "1 hora e 30 min" },
                          { valor: "2h", rotulo: "2 horas" },
                        ]}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-3 rounded-[14px] border border-[var(--g-84)] bg-[var(--w-100)] px-3.5 py-2.5">
                      <div>
                        <strong className="font-outfit fw-600 block text-[0.83rem] text-[var(--text-strong)]">
                          Ocultar calendário por padrão na Agenda
                        </strong>
                        <p className="font-agrave is-italic m-0 mt-0.5 text-[0.75rem] text-[var(--text-subtle)]">
                          Mantém o painel do calendário recolhido ao entrar para dar foco total à
                          linha do tempo.
                        </p>
                      </div>
                      <Interruptor
                        id="prefHideCalendarToggle"
                        marcado={prefs.ocultar_calendario}
                        aoAlternar={(v) => setPrefs((p) => ({ ...p, ocultar_calendario: v }))}
                        rotuloAria="Ocultar calendário por padrão"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-[14px] border border-[var(--g-84)] bg-[var(--w-100)] px-3.5 py-2.5">
                      <div>
                        <strong className="font-outfit fw-600 block text-[0.83rem] text-[var(--text-strong)]">
                          Expandir subtarefas na linha do tempo
                        </strong>
                        <p className="font-agrave is-italic m-0 mt-0.5 text-[0.75rem] text-[var(--text-subtle)]">
                          Exibe automaticamente todas as etapas das tarefas compostas na Agenda.
                        </p>
                      </div>
                      <Interruptor
                        id="prefExpandSubsToggle"
                        marcado={prefs.expandir_subtarefas}
                        aoAlternar={(v) => setPrefs((p) => ({ ...p, expandir_subtarefas: v }))}
                        rotuloAria="Expandir subtarefas na linha do tempo"
                      />
                    </div>
                  </div>
                </section>

                <div className="flex flex-col gap-2.5 rounded-[18px] border border-[var(--g-84)] bg-[var(--w-98)] p-4">
                  <span className="font-bogle text-[0.65rem] tracking-[0.12em] text-[var(--accent)]">
                    DADOS E PRIVACIDADE
                  </span>
                  <h3 className="font-outfit fw-600 m-0 text-[0.96rem] text-[var(--text-strong)]">
                    Cópia de segurança
                  </h3>
                  <p className="font-agrave m-0 text-[0.81rem] leading-[1.45] text-[var(--text-muted)]">
                    Baixe um arquivo JSON com todas as suas tarefas e subtarefas ou crie os
                    exemplos iniciais para hoje.
                  </p>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => void exportarBackup()}
                      className="pill-btn pill-btn-soft pill-btn-sm pill-btn-full"
                    >
                      Exportar tarefas (.json)
                    </button>
                    <button
                      type="button"
                      onClick={() => void restaurarTarefasExemplo()}
                      disabled={restaurandoExemplos}
                      className="pill-btn pill-btn-soft pill-btn-sm pill-btn-full"
                    >
                      {restaurandoExemplos
                        ? "Criando exemplos..."
                        : "Restaurar tarefas de exemplo"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <GavetaResponsiva
        aberto={modalExcluirAberto}
        aoFechar={() => setModalExcluirAberto(false)}
        kicker="AÇÃO IRREVERSÍVEL"
        titulo="Apagar conta permanentemente?"
        descricao={`A conta ${usuarioAtual?.email ?? ""} e todas as tarefas, subtarefas compostas e configurações salvas serão removidas.`}
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="confirmDeleteInput"
              className="font-outfit fw-600 text-[0.81rem] text-[var(--text-strong)]"
            >
              Digite <strong>APAGAR</strong> para confirmar
            </label>
            <input
              id="confirmDeleteInput"
              type="text"
              value={confirmacaoTexto}
              onChange={(e) => {
                setConfirmacaoTexto(e.target.value);
                setErroConfirmacao(false);
              }}
              placeholder="APAGAR"
              autoComplete="off"
              className="font-outfit h-10 w-full rounded-[12px] border border-[var(--g-80)] bg-[var(--w-100)] px-3 text-[0.88rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)]"
            />
            {erroConfirmacao ? (
              <span className="text-[0.76rem] font-semibold text-[var(--accent-deep)]">
                Digite APAGAR exatamente em maiúsculas para confirmar.
              </span>
            ) : null}
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setModalExcluirAberto(false)}
              className="pill-btn pill-btn-soft pill-btn-full"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => void confirmarExclusaoConta()}
              className="pill-btn pill-btn-danger pill-btn-full"
            >
              Confirmar exclusão
            </button>
          </div>
        </div>
      </GavetaResponsiva>
    </MolduraApp>
  );
}
