import type {
  ArmazenamentoAvatar,
  RepositorioLogs,
  UnidadeTrabalho,
} from "../dominio/contratos.js";
import { ErroValidacao, NaoEncontradoErro } from "../nucleo/erros.js";

export class ServicoConta {
  constructor(
    private readonly uow: UnidadeTrabalho,
    private readonly repoLogs: RepositorioLogs,
    private readonly armazenamento: ArmazenamentoAvatar,
  ) {}

  async apagarContaPermanentemente(usuarioId: string, confirmacao: string): Promise<void> {
    if (confirmacao.trim() !== "APAGAR") {
      throw new ErroValidacao("Digite APAGAR exatamente em maiúsculas para confirmar");
    }

    let urlAvatar = "";
    await this.uow.executarTransacao(async (repos) => {
      const usuario = await repos.perfil.buscarPorId(usuarioId);
      if (usuario === null) {
        throw new NaoEncontradoErro("Usuário não encontrado");
      }

      urlAvatar = usuario.url_avatar;
      await repos.sessoes.revogarTodasDoUsuario(usuarioId);
      await repos.perfil.removerUsuario(usuarioId);
    });

    // Remove tambem os logs vinculados no MongoDB e arquivo de avatar
    await this.repoLogs.removerPorUsuario(usuarioId);
    if (urlAvatar) {
      await this.armazenamento.removerAvatar(urlAvatar);
    }
  }
}
