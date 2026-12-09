import type { NextFunction, Request, Response } from "express";
import multer from "multer";
import { ZodError } from "zod";

export class ErroAplicacao extends Error {
  readonly mensagem: string;
  readonly codigoHttp: number;

  constructor(mensagem: string, codigoHttp: number = 400) {
    super(mensagem);
    this.name = "ErroAplicacao";
    this.mensagem = mensagem;
    this.codigoHttp = codigoHttp;
  }
}

export class ErroValidacao extends ErroAplicacao {
  constructor(mensagem: string) {
    super(mensagem, 422);
    this.name = "ErroValidacao";
  }
}

export class NaoEncontradoErro extends ErroAplicacao {
  constructor(mensagem: string = "Recurso não encontrado") {
    super(mensagem, 404);
    this.name = "NaoEncontradoErro";
  }
}

export class NaoAutorizadoErro extends ErroAplicacao {
  constructor(mensagem: string = "Não autorizado") {
    super(mensagem, 401);
    this.name = "NaoAutorizadoErro";
  }
}

export class ProibidoErro extends ErroAplicacao {
  constructor(mensagem: string = "Acesso negado") {
    super(mensagem, 403);
    this.name = "ProibidoErro";
  }
}

export class ConflitoErro extends ErroAplicacao {
  constructor(mensagem: string) {
    super(mensagem, 409);
    this.name = "ConflitoErro";
  }
}

export function tratadorDeErrosHttp(
  erro: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (erro instanceof ErroAplicacao) {
    res.status(erro.codigoHttp).json({ detalhe: erro.mensagem });
    return;
  }

  if (erro instanceof ZodError) {
    const primeira = erro.issues[0];
    const mensagem = primeira?.message || "Dados de entrada inválidos";
    res.status(422).json({ detalhe: mensagem });
    return;
  }

  if (erro instanceof multer.MulterError) {
    if (erro.code === "LIMIT_FILE_SIZE") {
      res.status(422).json({ detalhe: "A imagem precisa ter até 5 MB" });
      return;
    }
    res.status(422).json({ detalhe: "Não foi possível processar o arquivo enviado" });
    return;
  }

  if (erro instanceof SyntaxError) {
    res.status(400).json({ detalhe: "Corpo da requisição JSON inválido" });
    return;
  }

  console.error("Erro interno inesperado:", erro);
  res.status(500).json({ detalhe: "Erro interno no servidor" });
}
