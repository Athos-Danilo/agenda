import { ErroValidacao } from "../nucleo/erros.js";

export function validarENormalizarEmail(email: string): string {
  const emailLimpo = email.trim().toLowerCase();
  const partes = emailLimpo.split("@");
  if (partes.length !== 2 || !partes[0] || !partes[1].includes(".")) {
    throw new ErroValidacao("Informe um e-mail válido");
  }
  return emailLimpo;
}

export function validarSenhaForte(senha: string): void {
  if (senha.length < 6) {
    throw new ErroValidacao("A senha deve ter pelo menos 6 caracteres");
  }
}
