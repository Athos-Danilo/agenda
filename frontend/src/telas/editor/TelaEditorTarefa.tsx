import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, ArrowDown, ArrowUp, Check, GripVertical, Trash2 } from "lucide-react";
import { Reorder } from "motion/react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { toast } from "sonner";
import { z } from "zod";

import { apiTarefas, ErroApi } from "../../biblioteca/api";
import { obterDataHojeIso } from "../../biblioteca/datas";
import { ChipContaUsuario, MolduraApp } from "../../componentes/layout/MolduraApp";
import { SeletorPersonalizado } from "../../componentes/ui/SeletorPersonalizado";
import { usarInterface } from "../../estados/usarInterface";
import { usarSessao } from "../../estados/usarSessao";
import type { SubtarefaEntrada } from "../../tipos/dominio";
import { CartaoPreviaAoVivo } from "./CartaoPreviaAoVivo";

const esquemaTarefa = z.object({
  titulo: z.string().trim().min(1, "Digite um título para salvar a tarefa.").max(120),
  descricao: z.string().max(2000),
  data_agendada: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida."),
  dia_todo: z.boolean(),
  horario: z.string().regex(/^\d{2}:\d{2}$/, "Horário inválido."),
  duracao: z.string().min(1),
});

type CamposFormularioTarefa = z.infer<typeof esquemaTarefa>;

interface SubtarefaLocal extends SubtarefaEntrada {
  chaveLocal: string;
}

export function TelaEditorTarefa() {
  const { id } = useParams<{ id: string }>();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { preferencias } = usarSessao();
  const { definirDataSelecionada } = usarInterface();

  const modoEdicao = Boolean(id);
  const dataInicialParam = params.get("data") || obterDataHojeIso();
  const diaTodoInicial = params.get("diaTodo") === "1";

  const [subtarefas, setSubtarefas] = useState<SubtarefaLocal[]>([]);
  const [novoTituloEtapa, setNovoTituloEtapa] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState("");
  const [contaAberta, setContaAberta] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CamposFormularioTarefa>({
    resolver: zodResolver(esquemaTarefa),
    defaultValues: {
      titulo: "",
      descricao: "",
      data_agendada: dataInicialParam,
      dia_todo: diaTodoInicial,
      horario: "11:00",
      duracao: preferencias.duracao_padrao || "1h",
    },
  });

  const { data: tarefaExistente, isLoading: carregandoTarefa } = useQuery({
    queryKey: ["tarefa", id],
    queryFn: () => apiTarefas.buscarPorId(id!),
    enabled: modoEdicao,
  });

  useEffect(() => {
    if (tarefaExistente) {
      reset({
        titulo: tarefaExistente.titulo,
        descricao: tarefaExistente.descricao,
        data_agendada: tarefaExistente.data_agendada,
        dia_todo: tarefaExistente.dia_todo,
        horario: tarefaExistente.horario,
        duracao: tarefaExistente.duracao,
      });
      setSubtarefas(
        tarefaExistente.subtarefas.map((s) => ({
          id: s.id,
          titulo: s.titulo,
          concluida: s.concluida,
          chaveLocal: s.id,
        }))
      );
    }
  }, [tarefaExistente, reset]);

  const valoresAtuais = watch();

  function adicionarEtapaLocal() {
    const limpo = novoTituloEtapa.trim();
    if (!limpo) return;
    setSubtarefas((atual) => [
      ...atual,
      {
        chaveLocal: `etapa-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        titulo: limpo,
        concluida: false,
      },
    ]);
    setNovoTituloEtapa("");
  }

  function moverEtapa(indice: number, direcao: -1 | 1) {
    const destino = indice + direcao;
    if (destino < 0 || destino >= subtarefas.length) return;
    const copia = [...subtarefas];
    const [removida] = copia.splice(indice, 1);
    copia.splice(destino, 0, removida);
    setSubtarefas(copia);
  }

  function invalidarCaches() {
    void queryClient.invalidateQueries({ queryKey: ["agenda-dia"] });
    void queryClient.invalidateQueries({ queryKey: ["agenda-calendario"] });
    void queryClient.invalidateQueries({ queryKey: ["monitor-agenda-hoje"] });
    void queryClient.invalidateQueries({ queryKey: ["tarefas-gestao"] });
    void queryClient.invalidateQueries({ queryKey: ["perfil"] });
  }

  async function salvarTarefa(campos: CamposFormularioTarefa) {
    setSalvando(true);
    setErroEnvio("");
    try {
      const carga = {
        titulo: campos.titulo.trim(),
        descricao: campos.descricao.trim(),
        data_agendada: campos.data_agendada,
        dia_todo: campos.dia_todo,
        horario: campos.dia_todo ? "00:00" : campos.horario,
        duracao: campos.dia_todo ? "Dia todo" : campos.duracao,
        concluida:
          subtarefas.length > 0
            ? subtarefas.every((s) => s.concluida)
            : (tarefaExistente?.concluida ?? false),
        subtarefas: subtarefas.map((s) => ({
          id: s.id ?? null,
          titulo: s.titulo,
          concluida: s.concluida,
        })),
      };

      const salva = modoEdicao
        ? await apiTarefas.editar(id!, carga)
        : await apiTarefas.criar(carga);

      invalidarCaches();
      definirDataSelecionada(salva.data_agendada);
      toast.success(modoEdicao ? "Tarefa atualizada" : "Tarefa salva na agenda");
      navigate("/agenda");
    } catch (erro) {
      const mensagem = erro instanceof ErroApi ? erro.message : "Erro ao salvar tarefa.";
      setErroEnvio(mensagem);
      toast.error(mensagem);
    } finally {
      setSalvando(false);
    }
  }

  async function excluirTarefaAtual() {
    if (!id) return;
    try {
      await apiTarefas.excluir(id);
      invalidarCaches();
      toast.success("Tarefa excluída");
      navigate("/tarefas");
    } catch (erro) {
      toast.error(erro instanceof ErroApi ? erro.message : "Erro ao excluir tarefa.");
    }
  }

  return (
    <MolduraApp
      etiquetaMobile={modoEdicao ? "Editar" : "Nova"}
      gavetaContaAberta={contaAberta}
      aoDefinirGavetaConta={setContaAberta}
      cabecalhoDireitaMobile={
        <Link
          to="/tarefas"
          className="rounded-full border border-[var(--g-80)] bg-[var(--w-94)] px-3 py-1 text-[0.74rem] font-semibold text-[var(--text-strong)]"
        >
          Lista
        </Link>
      }
    >
      <main className="painel-flutuante" aria-label="Cadastro e edição de tarefa">
        <header className="flex flex-wrap items-center justify-between gap-3.5 border-b border-[var(--g-88)] px-4 pt-4 pb-3.5 md:px-6 md:pt-4.5">
          <div>
            <span className="font-bogle mb-0.5 block text-[0.68rem] tracking-[0.12em] text-[var(--accent)]">
              {modoEdicao ? "ATUALIZAÇÃO DE ENTREGA" : "CRIAÇÃO E COMPOSIÇÃO"}
            </span>
            <h1 className="font-outfit fw-600 m-0 text-[1.35rem] leading-[1.2] tracking-[-0.02em] text-[var(--text-strong)]">
              {modoEdicao ? "Editar Tarefa" : "Nova Tarefa"}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link to="/agenda" className="pill-btn pill-btn-soft hidden sm:inline-flex">
              Voltar à Agenda
            </Link>
            <Link to="/tarefas" className="pill-btn pill-btn-soft hidden sm:inline-flex">
              Gestão de Tarefas
            </Link>
            <ChipContaUsuario aoClicar={() => setContaAberta(true)} />
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 pt-5 pb-7 md:px-6">
          {modoEdicao && carregandoTarefa ? (
            <div className="flex flex-col gap-3">
              <div className="skeleton-bloco h-48 w-full" />
              <div className="skeleton-bloco h-36 w-full" />
            </div>
          ) : (
            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(290px,0.9fr)]">
              <form
                onSubmit={handleSubmit((dados) => void salvarTarefa(dados))}
                className="flex flex-col gap-5 rounded-[18px] border border-[var(--g-84)] bg-[var(--w-98)] p-5"
                noValidate
              >
                {/* Secao 1: Dados basicos */}
                <div className="flex flex-col gap-3.5 border-b border-[var(--g-88)] pb-4.5">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="taskTitleInput"
                      className="font-outfit fw-600 text-[0.82rem] text-[var(--text-strong)]"
                    >
                      Título da tarefa
                    </label>
                    <input
                      id="taskTitleInput"
                      type="text"
                      maxLength={120}
                      placeholder="Ex: Preparar apresentação do trimestre"
                      {...register("titulo")}
                      className="font-outfit w-full rounded-[12px] border border-[var(--g-80)] bg-[var(--w-100)] px-3.5 py-2.5 text-[0.88rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)]"
                    />
                    {errors.titulo ? (
                      <span className="text-[0.76rem] font-semibold text-[var(--accent-deep)]">
                        {errors.titulo.message}
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="taskDescInput"
                      className="font-outfit fw-600 text-[0.82rem] text-[var(--text-strong)]"
                    >
                      Descrição ou contexto
                    </label>
                    <textarea
                      id="taskDescInput"
                      rows={2}
                      placeholder="Detalhes, objetivo da entrega ou observações importantes..."
                      {...register("descricao")}
                      className="font-agrave min-h-[68px] w-full resize-y rounded-[12px] border border-[var(--g-80)] bg-[var(--w-100)] px-3.5 py-2.5 text-[0.88rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)]"
                    />
                  </div>

                  <label
                    htmlFor="taskAllDayCheckbox"
                    className={`flex cursor-pointer items-center gap-3 rounded-[14px] border px-3.5 py-2.5 transition-all ${
                      valoresAtuais.dia_todo
                        ? "border-[var(--accent-tint)] bg-[var(--accent-soft)]"
                        : "border-[var(--g-84)] bg-[var(--w-100)] hover:border-[var(--g-62)]"
                    }`}
                  >
                    <input
                      id="taskAllDayCheckbox"
                      type="checkbox"
                      checked={Boolean(valoresAtuais.dia_todo)}
                      onChange={(e) => {
                        const marcado = e.target.checked;
                        setValue("dia_todo", marcado, { shouldDirty: true });
                        if (!marcado && valoresAtuais.duracao === "Dia todo") {
                          setValue("duracao", preferencias.duracao_padrao || "1h", {
                            shouldDirty: true,
                          });
                          if (valoresAtuais.horario === "00:00") {
                            setValue("horario", "11:00", { shouldDirty: true });
                          }
                        }
                        setErroEnvio("");
                      }}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`grid h-5 w-5 shrink-0 place-items-center rounded-[6px] border-[1.7px] transition-all ${
                        valoresAtuais.dia_todo
                          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--w-100)]"
                          : "border-[var(--g-46)] bg-[var(--w-100)] text-transparent"
                      }`}
                    >
                      <Check size={12} strokeWidth={2.7} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <strong className="font-outfit fw-600 block text-[0.84rem] text-[var(--text-strong)]">
                        O dia todo
                      </strong>
                      <span className="font-agrave is-italic block text-[0.78rem] text-[var(--text-subtle)]">
                        Sem horário nem duração definidos; fica sempre empilhada no topo da agenda.
                      </span>
                    </span>
                  </label>

                  <div
                    className={`grid grid-cols-1 gap-3 ${
                      valoresAtuais.dia_todo ? "sm:grid-cols-1" : "sm:grid-cols-3"
                    }`}
                  >
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="taskDateInput"
                        className="font-outfit fw-600 text-[0.82rem] text-[var(--text-strong)]"
                      >
                        Data na agenda
                      </label>
                      <input
                        id="taskDateInput"
                        type="date"
                        {...register("data_agendada")}
                        className="font-outfit w-full rounded-[12px] border border-[var(--g-80)] bg-[var(--w-100)] px-3 py-2.5 text-[0.88rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)]"
                      />
                    </div>

                    {!valoresAtuais.dia_todo ? (
                      <>
                        <div className="flex flex-col gap-1.5">
                          <label
                            htmlFor="taskTimeInput"
                            className="font-outfit fw-600 text-[0.82rem] text-[var(--text-strong)]"
                          >
                            Horário
                          </label>
                          <input
                            id="taskTimeInput"
                            type="time"
                            {...register("horario")}
                            className="font-outfit w-full rounded-[12px] border border-[var(--g-80)] bg-[var(--w-100)] px-3 py-2.5 text-[0.88rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)]"
                          />
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label
                            htmlFor="taskDurationSelect"
                            className="font-outfit fw-600 text-[0.82rem] text-[var(--text-strong)]"
                          >
                            Duração
                          </label>
                          <SeletorPersonalizado
                            id="taskDurationSelect"
                            variante="campo"
                            valor={valoresAtuais.duracao}
                            aoAlterar={(v) => setValue("duracao", v, { shouldDirty: true })}
                            opcoes={[
                              { valor: "30min", rotulo: "30 minutos" },
                              { valor: "45min", rotulo: "45 minutos" },
                              { valor: "1h", rotulo: "1 hora" },
                              { valor: "1h 30m", rotulo: "1 hora e 30 min" },
                              { valor: "2h", rotulo: "2 horas" },
                              { valor: "3h", rotulo: "3 horas" },
                            ]}
                          />
                        </div>
                      </>
                    ) : null}
                  </div>
                </div>

                {/* Secao 2: Compositor de Subtarefas com Drag-and-Drop */}
                <div className="flex flex-col gap-3.5">
                  <div>
                    <span className="font-outfit fw-600 block text-[0.82rem] text-[var(--text-strong)]">
                      Subtarefas da entrega
                    </span>
                    <span className="font-agrave is-italic text-[0.78rem] text-[var(--text-subtle)]">
                      Adicione etapas simples para acompanhar o progresso na agenda
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
                    <input
                      type="text"
                      value={novoTituloEtapa}
                      onChange={(e) => setNovoTituloEtapa(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          adicionarEtapaLocal();
                        }
                      }}
                      placeholder="Escreva uma etapa ou subtarefa e pressione Adicionar..."
                      className="font-outfit w-full rounded-[12px] border border-[var(--g-80)] bg-[var(--w-100)] px-3 py-2 text-[0.86rem] text-[var(--text-strong)] outline-none focus:border-[var(--accent)]"
                    />

                    <button
                      type="button"
                      onClick={adicionarEtapaLocal}
                      className="pill-btn pill-btn-soft"
                    >
                      Adicionar etapa
                    </button>
                  </div>

                  {subtarefas.length === 0 ? (
                    <div className="rounded-[12px] border border-dashed border-[var(--g-75)] bg-[var(--w-100)] p-3.5 text-center text-[0.8rem] text-[var(--text-subtle)]">
                      Nenhuma etapa adicionada. A tarefa será salva como item simples.
                    </div>
                  ) : (
                    <Reorder.Group
                      axis="y"
                      values={subtarefas}
                      onReorder={setSubtarefas}
                      className="flex flex-col gap-2 p-0 m-0 list-none"
                    >
                      {subtarefas.map((etapa, indice) => (
                        <Reorder.Item
                          key={etapa.chaveLocal}
                          value={etapa}
                          className="grid grid-cols-[auto_auto_minmax(0,1fr)_auto] items-center gap-2.5 rounded-[12px] border border-[var(--g-84)] bg-[var(--w-100)] px-3 py-2"
                        >
                          <GripVertical
                            size={15}
                            className="cursor-grab text-[var(--text-subtle)] active:cursor-grabbing"
                            aria-hidden="true"
                          />

                          <button
                            type="button"
                            onClick={() =>
                              setSubtarefas((atual) =>
                                atual.map((s) =>
                                  s.chaveLocal === etapa.chaveLocal
                                    ? { ...s, concluida: !s.concluida }
                                    : s
                                )
                              )
                            }
                            aria-label={`Alternar ${etapa.titulo}`}
                            className={`grid h-[19px] w-[19px] place-items-center rounded-[6px] border-[1.5px] ${
                              etapa.concluida
                                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--w-100)]"
                                : "border-[var(--g-70)] bg-[var(--w-100)] text-transparent"
                            }`}
                          >
                            <Check size={11} strokeWidth={2.6} />
                          </button>

                          <span
                            className={`truncate text-[0.84rem] ${
                              etapa.concluida
                                ? "text-[var(--text-subtle)] line-through"
                                : "text-[var(--text-strong)]"
                            }`}
                          >
                            {etapa.titulo}
                          </span>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moverEtapa(indice, -1)}
                              disabled={indice === 0}
                              aria-label="Mover etapa para cima"
                              className="grid h-[26px] w-[26px] place-items-center rounded-[8px] bg-[var(--w-94)] text-[var(--text-muted)] disabled:opacity-40"
                            >
                              <ArrowUp size={13} />
                            </button>

                            <button
                              type="button"
                              onClick={() => moverEtapa(indice, 1)}
                              disabled={indice === subtarefas.length - 1}
                              aria-label="Mover etapa para baixo"
                              className="grid h-[26px] w-[26px] place-items-center rounded-[8px] bg-[var(--w-94)] text-[var(--text-muted)] disabled:opacity-40"
                            >
                              <ArrowDown size={13} />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setSubtarefas((atual) =>
                                  atual.filter((s) => s.chaveLocal !== etapa.chaveLocal)
                                )
                              }
                              aria-label={`Remover ${etapa.titulo}`}
                              className="grid h-[26px] w-[26px] place-items-center rounded-[8px] bg-[var(--w-94)] text-[var(--text-muted)] hover:bg-[var(--g-84)]"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </Reorder.Item>
                      ))}
                    </Reorder.Group>
                  )}
                </div>

                {erroEnvio ? (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-[12px] border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-[0.82rem] font-medium text-[#b91c1c]"
                  >
                    <AlertCircle size={16} className="mt-0.5 shrink-0" />
                    <span>{erroEnvio}</span>
                  </div>
                ) : null}

                {/* Rodape do formulario */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {modoEdicao ? (
                      <button
                        type="button"
                        onClick={() => void excluirTarefaAtual()}
                        className="pill-btn pill-btn-danger"
                      >
                        Excluir tarefa
                      </button>
                    ) : null}
                    <Link to="/agenda" className="pill-btn pill-btn-soft">
                      Cancelar
                    </Link>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="submit"
                      disabled={salvando}
                      className="pill-btn pill-btn-primary"
                    >
                      {salvando ? "Salvando..." : "Salvar na agenda"}
                    </button>
                  </div>
                </div>
              </form>

              <CartaoPreviaAoVivo
                titulo={valoresAtuais.titulo || ""}
                descricao={valoresAtuais.descricao || ""}
                dataAgendada={valoresAtuais.data_agendada || dataInicialParam}
                horario={valoresAtuais.horario || "11:00"}
                duracao={valoresAtuais.duracao || "1h"}
                diaTodo={Boolean(valoresAtuais.dia_todo)}
                etapas={subtarefas}
              />
            </div>
          )}
        </div>
      </main>
    </MolduraApp>
  );
}
