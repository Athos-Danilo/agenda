import { Router } from "express";

import { esquemaQueryAgendaDia, esquemaQueryCalendario } from "../../esquemas/tarefa.js";
import {
  type ServicosAplicacao,
  criarMiddlewareAutenticacao,
  envolverRota,
  obterUsuarioAtual,
} from "../dependencias.js";
import { montarTarefaSaida } from "../serializadores.js";

export function criarRoteadorAgenda(servicos: ServicosAplicacao): Router {
  const roteador = Router();
  const autenticar = criarMiddlewareAutenticacao(servicos);

  roteador.use(autenticar);

  roteador.get(
    "/dia",
    envolverRota(async (req, res) => {
      const usuarioAtual = obterUsuarioAtual(res);
      const consulta = esquemaQueryAgendaDia.parse(req.query);
      const agenda = await servicos.servicoAgenda.obterAgendaDoDia(
        usuarioAtual.id,
        consulta.data,
        consulta.busca,
      );

      res.json({
        data_agendada: agenda.data_agendada,
        resumo: agenda.resumo,
        tarefas: agenda.tarefas.map(montarTarefaSaida),
      });
    }),
  );

  roteador.get(
    "/calendario",
    envolverRota(async (req, res) => {
      const usuarioAtual = obterUsuarioAtual(res);
      const consulta = esquemaQueryCalendario.parse(req.query);
      const marcadores = await servicos.servicoAgenda.obterResumoMensal(
        usuarioAtual.id,
        consulta.ano,
        consulta.mes,
      );

      res.json(marcadores);
    }),
  );

  return roteador;
}
