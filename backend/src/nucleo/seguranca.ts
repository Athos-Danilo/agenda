import crypto from "node:crypto";

import jwt from "jsonwebtoken";

import type { Configuracoes } from "./configuracoes.js";
import { NaoAutorizadoErro } from "./erros.js";

const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_TAMANHO_CHAVE = 64;
const SCRYPT_MAXMEM = 32 * 1024 * 1024;

export function calcularIniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) {
    return "US";
  }
  if (partes.length === 1) {
    return partes[0].slice(0, 2).toUpperCase();
  }
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
}

export function gerarHashTexto(texto: string): string {
  return crypto.createHash("sha256").update(texto, "utf8").digest("hex");
}

export function normalizarRespostaSecreta(resposta: string): string {
  return resposta.trim().toLowerCase().split(/\s+/).filter(Boolean).join(" ");
}

export function gerarHashSegredo(segredo: string): string {
  const salt = crypto.randomBytes(16);
  const derivado = crypto.scryptSync(
    Buffer.from(segredo, "utf8"),
    salt,
    SCRYPT_TAMANHO_CHAVE,
    { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P, maxmem: SCRYPT_MAXMEM },
  );
  return `${salt.toString("hex")}:${derivado.toString("hex")}`;
}

export function verificarHashSegredo(segredo: string, hashSalvo: string): boolean {
  if (!hashSalvo || !hashSalvo.includes(":")) {
    return false;
  }

  const indice = hashSalvo.indexOf(":");
  const saltHex = hashSalvo.slice(0, indice);
  const esperadoHex = hashSalvo.slice(indice + 1);

  if (!/^[0-9a-fA-F]+$/.test(saltHex) || !/^[0-9a-fA-F]+$/.test(esperadoHex)) {
    return false;
  }

  const salt = Buffer.from(saltHex, "hex");
  const esperado = Buffer.from(esperadoHex, "hex");
  if (salt.length === 0 || esperado.length !== SCRYPT_TAMANHO_CHAVE) {
    return false;
  }

  const derivado = crypto.scryptSync(
    Buffer.from(segredo, "utf8"),
    salt,
    SCRYPT_TAMANHO_CHAVE,
    { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P, maxmem: SCRYPT_MAXMEM },
  );

  if (derivado.length !== esperado.length) {
    return false;
  }
  return crypto.timingSafeEqual(derivado, esperado);
}

export interface CargaTokenJwt {
  jti: string;
  sub: string;
  tipo: "acesso" | "refresh";
  manter_conectado?: boolean;
  iat: number;
  exp: number;
}

export function criarTokenAcesso(usuarioId: string, configuracoes: Configuracoes): string {
  const agoraSegundos = Math.floor(Date.now() / 1000);
  const expiraSegundos = agoraSegundos + configuracoes.expiracao_access_minutos * 60;
  const carga = {
    jti: crypto.randomUUID(),
    sub: usuarioId,
    tipo: "acesso",
    iat: agoraSegundos,
    exp: expiraSegundos,
  };
  return jwt.sign(carga, configuracoes.chave_secreta, { algorithm: "HS256" });
}

export function criarTokenRefresh(
  usuarioId: string,
  manterConectado: boolean,
  configuracoes: Configuracoes,
): { token: string; expiraEm: Date } {
  const agoraMs = Date.now();
  const dias = manterConectado
    ? configuracoes.expiracao_refresh_dias_longo
    : configuracoes.expiracao_refresh_dias_curto;
  const expiraMs = agoraMs + dias * 24 * 60 * 60 * 1000;
  const agoraSegundos = Math.floor(agoraMs / 1000);
  const expiraSegundos = Math.floor(expiraMs / 1000);

  const carga = {
    jti: crypto.randomUUID(),
    sub: usuarioId,
    tipo: "refresh",
    manter_conectado: manterConectado,
    iat: agoraSegundos,
    exp: expiraSegundos,
  };
  const token = jwt.sign(carga, configuracoes.chave_secreta, { algorithm: "HS256" });
  return { token, expiraEm: new Date(expiraMs) };
}

export function decodificarToken(token: string, configuracoes: Configuracoes): CargaTokenJwt {
  try {
    const dados = jwt.verify(token, configuracoes.chave_secreta, {
      algorithms: ["HS256"],
    });
    if (typeof dados === "string") {
      throw new NaoAutorizadoErro("Sessão inválida ou expirada");
    }
    return dados as unknown as CargaTokenJwt;
  } catch {
    throw new NaoAutorizadoErro("Sessão inválida ou expirada");
  }
}
