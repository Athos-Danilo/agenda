import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { apiAgenda } from "../biblioteca/api";
import { horarioParaMinutos, obterDataHojeIso, obterHorarioAtualMinutos } from "../biblioteca/datas";
import { tocarSomNotificacao } from "../biblioteca/som";
import { usarSessao } from "../estados/usarSessao";

function estaEmNaoPerturbe(horaAtual: number): boolean {
  return horaAtual >= 22 || horaAtual < 7;
}

// Monitora lembretes das tarefas de hoje respeitando antecedencia e Modo Nao Perturbe
export function MonitorAlertas() {
  const { usuario, preferencias } = usarSessao();
  const disparadosRef = useRef<Set<string>>(new Set());
  const hoje = obterDataHojeIso();

  const { data: agendaHoje } = useQuery({
    queryKey: ["monitor-agenda-hoje", hoje],
    queryFn: () => apiAgenda.obterDia(hoje, ""),
    enabled: Boolean(usuario) && preferencias.notificar_lembretes,
    refetchInterval: 60_000,
    staleTime: 30_000,
  });

  useEffect(() => {
    if (!usuario || !preferencias.notificar_lembretes || !agendaHoje) return;

    function verificarLembretes() {
      const agora = new Date();
      if (preferencias.modo_nao_perturbe && estaEmNaoPerturbe(agora.getHours())) {
        return;
      }

      const minutosAgora = obterHorarioAtualMinutos();
      const antecedencia = preferencias.antecedencia_minutos;

      for (const tarefa of agendaHoje!.tarefas) {
        if (tarefa.concluida || tarefa.dia_todo) continue;

        const minTarefa = horarioParaMinutos(tarefa.horario);
        const faltam = minTarefa - minutosAgora;

        if (faltam >= 0 && faltam <= antecedencia) {
          const chave = `${tarefa.id}:${tarefa.horario}`;
          if (disparadosRef.current.has(chave)) continue;
          disparadosRef.current.add(chave);

          const textoTempo = faltam === 0 ? "Agora" : `Em ${faltam} min`;
          toast.info(`${textoTempo}: ${tarefa.titulo}`, {
            description: `Agendada para ${tarefa.horario}`,
          });
          tocarSomNotificacao(preferencias.som_notificacao);
        }
      }
    }

    verificarLembretes();
    const timer = window.setInterval(verificarLembretes, 30_000);
    return () => window.clearInterval(timer);
  }, [usuario, agendaHoje, preferencias]);

  return null;
}
