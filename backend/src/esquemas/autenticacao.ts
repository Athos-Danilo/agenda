import { z } from "zod";

export const esquemaCadastro = z.object({
  nome: z.string().min(1, "Informe o nome da conta").max(120),
  email: z.string().min(5, "Informe um e-mail válido").max(255),
  senha: z.string().min(6, "A senha deve ter pelo menos 6 caracteres").max(128),
  pergunta_secreta: z
    .string()
    .min(3, "Informe uma pergunta secreta com pelo menos 3 caracteres")
    .max(200),
  resposta_secreta: z.string().min(1, "Informe a resposta da sua pergunta secreta").max(200),
  foco: z.string().max(80).default("Trabalho e Projetos"),
  tela_inicial: z.string().max(60).default("Agenda por Horários"),
  aceitou_termos: z.boolean(),
  manter_conectado: z.boolean().default(true),
});

export const esquemaLogin = z.object({
  email: z.string().min(3, "E-mail ou senha inválidos").max(255),
  senha: z.string().min(1, "E-mail ou senha inválidos").max(128),
  manter_conectado: z.boolean().default(true),
});

export const esquemaBuscarPergunta = z.object({
  email: z.string().min(3, "Informe um e-mail válido").max(255),
});

export const esquemaRedefinirSenha = z.object({
  email: z.string().min(3, "Informe um e-mail válido").max(255),
  resposta_secreta: z.string().min(1, "Informe a resposta da pergunta secreta").max(200),
  nova_senha: z.string().min(6, "A senha deve ter pelo menos 6 caracteres").max(128),
});

export const esquemaRenovarToken = z.object({
  token_refresh: z.string().min(1, "Token de renovação inválido"),
});

export const esquemaSair = z.object({
  token_refresh: z.string().nullable().optional().default(null),
});
