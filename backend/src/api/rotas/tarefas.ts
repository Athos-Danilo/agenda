import { Router } from "express";

import {
  esquemaAtualizarSubtarefa,
  esquemaQueryGestao,
  esquemaTarefaEntrada,
} from "../../esquemas/tarefa.js";
import {
  type ServicosAplicacao,
  criarMiddlewareAutenticacao,
  envolverRota,
  obterUsuarioAtual,
} from "../dependencias.js";
import { montarTarefaSaida } from "../serializadores.js";

export function criarRoteadorTarefas(servicos: ServicosAplicacao): Router {
  const roteador = Router();
  const autenticar = criarMiddlewareAutenticacao(servicos);

  roteador.use(autenticar);

  // Rotas fixas devem ficar antes de /:tarefaId
  roteador.get(
    "/manage",
    envolverRota(async (req, res) => {
      const usuarioAtual = obterUsuarioAtual(res);
      const consulta = esquemaQueryGestao.parse(req.query);
      const resultado = await servicos.servicoTarefas.listarGestao(usuarioAtual.id, consulta);

      res.json({
        kpis: resultado.kpis,
        itens: resultado.itens.map(montarTarefaSaida),
      });
    }),
  );

  roteador.post(
    "/",
    envolverRota(async (req, res) => {
      const usuarioAtual = obterUsuarioAtual(res);
      const corpo = esquemaTarefaEntrada.parse(req.body ?? {});
      const tarefa = await servicos.servicoTarefas.criarTarefa(usuarioAtual.id, corpo);

      res.status(201).json(montarTarefaSaida(tarefa));
    }),
  );

  roteador.get(
    "/:tarefaId",
    envolverRota(async (req, res) => {
      const usuarioAtual = obterUsuarioAtual(res);
      const tarefa = await servicos.servicoTarefas.buscarPorId(
        usuarioAtual.id,
        req.params.tarefaId,
      );

      res.json(montarTarefaSaida(tarefa));
    }),
  );

  roteador.put(
    "/:tarefaId",
    envolverRota(async (req, res) => {
      const usuarioAtual = obterUsuarioAtual(res);
      const corpo = esquemaTarefaEntrada.parse(req.body ?? {});
      const tarefa = await servicos.servicoTarefas.editarTarefa(
        usuarioAtual.id,
        req.params.tarefaId,
        corpo,
      );

      res.json(montarTarefaSaida(tarefa));
    }),
  );

  roteador.patch(
    "/:tarefaId/toggle",
    envolverRota(async (req, res) => {
      const usuarioAtual = obterUsuarioAtual(res);
      const tarefa = await servicos.servicoTarefas.alternarConclusao(
        usuarioAtual.id,
        req.params.tarefaId,
      );

      res.json(montarTarefaSaida(tarefa));
    }),
  );

  roteador.delete(
    "/:tarefaId",
    envolverRota(async (req, res) => {
      const usuarioAtual = obterUsuarioAtual(res);
      await servicos.servicoTarefas.excluirTarefa(usuarioAtual.id, req.params.tarefaId);

      res.status(204).send();
    }),
  );

  roteador.patch(
    "/:tarefaId/subtasks/:subtarefaId",
    envolverRota(async (req, res) => {
      const usuarioAtual = obterUsuarioAtual(res);
      const corpo = esquemaAtualizarSubtarefa.parse(req.body ?? {});
      const tarefa = await servicos.servicoTarefas.atualizarSubtarefa(
        usuarioAtual.id,
        req.params.tarefaId,
        req.params.subtarefaId,
        corpo.concluida,
      );

      res.json(montarTarefaSaida(tarefa));
    }),
  );

  return roteador;
}
