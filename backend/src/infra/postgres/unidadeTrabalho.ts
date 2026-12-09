import type { Pool } from "pg";

import type {
  RepositorioPerfil,
  RepositorioSessoes,
  RepositorioTarefas,
  RepositoriosSql,
  UnidadeTrabalho,
} from "../../dominio/contratos.js";
import {
  RepositorioPerfilPostgres,
  RepositorioSessoesPostgres,
  RepositorioTarefasPostgres,
} from "./repositorios.js";

export class UnidadeTrabalhoPostgres implements UnidadeTrabalho {
  perfil: RepositorioPerfil;
  sessoes: RepositorioSessoes;
  tarefas: RepositorioTarefas;

  constructor(private readonly pool: Pool) {
    this.perfil = new RepositorioPerfilPostgres(pool);
    this.sessoes = new RepositorioSessoesPostgres(pool);
    this.tarefas = new RepositorioTarefasPostgres(pool);
  }

  async executarTransacao<T>(trabalho: (repos: RepositoriosSql) => Promise<T>): Promise<T> {
    const cliente = await this.pool.connect();
    try {
      await cliente.query("BEGIN");
      const repos: RepositoriosSql = {
        perfil: new RepositorioPerfilPostgres(cliente),
        sessoes: new RepositorioSessoesPostgres(cliente),
        tarefas: new RepositorioTarefasPostgres(cliente),
      };
      const resultado = await trabalho(repos);
      await cliente.query("COMMIT");
      return resultado;
    } catch (erro) {
      await cliente.query("ROLLBACK");
      throw erro;
    } finally {
      cliente.release();
    }
  }
}
