import type { Collection, Db } from "mongodb";

import type { RepositorioLogs } from "../../dominio/contratos.js";
import type { LogAtividade } from "../../dominio/entidades.js";

interface DocumentoLogAtividade {
  _id: string;
  usuario_id: string;
  acao: string;
  detalhes: Record<string, unknown>;
  criado_em: Date | string;
}

export class RepositorioLogsMongo implements RepositorioLogs {
  private readonly colecao: Collection<DocumentoLogAtividade>;

  constructor(banco: Db) {
    this.colecao = banco.collection<DocumentoLogAtividade>("logs_atividade");
  }

  async registrar(log: LogAtividade): Promise<void> {
    await this.colecao.insertOne({
      _id: log.id,
      usuario_id: log.usuario_id,
      acao: log.acao,
      detalhes: log.detalhes,
      criado_em: log.criado_em,
    });
  }

  async listarRecentes(usuarioId: string, limite: number = 30): Promise<LogAtividade[]> {
    const docs = await this.colecao
      .find({ usuario_id: usuarioId })
      .sort({ criado_em: -1 })
      .limit(limite)
      .toArray();

    return docs.map((doc) => ({
      id: String(doc._id),
      usuario_id: doc.usuario_id,
      acao: doc.acao,
      detalhes: doc.detalhes ?? {},
      criado_em: doc.criado_em instanceof Date ? doc.criado_em : new Date(doc.criado_em),
    }));
  }

  async removerPorUsuario(usuarioId: string): Promise<number> {
    const res = await this.colecao.deleteMany({ usuario_id: usuarioId });
    return res.deletedCount;
  }
}
