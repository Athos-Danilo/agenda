import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

import type { ArmazenamentoAvatar } from "../../dominio/contratos.js";

export class ArmazenamentoLocal implements ArmazenamentoAvatar {
  private readonly pastaBase: string;

  constructor(pastaBase: string = "uploads") {
    this.pastaBase = path.resolve(pastaBase);
  }

  async salvarAvatar(
    usuarioId: string,
    conteudoBytes: Buffer,
    _tipoConteudo: string,
  ): Promise<string> {
    await fs.mkdir(this.pastaBase, { recursive: true });
    const sufixo = crypto.randomBytes(5).toString("hex");
    const nomeArquivo = `${usuarioId}-${sufixo}.png`;
    const destino = path.join(this.pastaBase, nomeArquivo);
    await fs.writeFile(destino, conteudoBytes);
    return `/uploads/${nomeArquivo}`;
  }

  async removerAvatar(urlAvatar: string): Promise<void> {
    if (!urlAvatar.startsWith("/uploads/")) {
      return;
    }
    const nomeArquivo = path.basename(urlAvatar);
    const caminho = path.join(this.pastaBase, nomeArquivo);
    try {
      await fs.unlink(caminho);
    } catch {
      // Arquivo ja removido ou inexistente nao impede conclusao da operacao
    }
  }
}
