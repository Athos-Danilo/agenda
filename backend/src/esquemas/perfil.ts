import { z } from "zod";

import { TEMAS_AVATAR } from "../dominio/enumeracoes.js";

export const esquemaAtualizarPerfil = z.object({
  nome: z.string().min(1, "O nome da conta não pode ficar vazio").max(120),
  email: z.string().min(5, "Informe um e-mail válido").max(255).nullable().optional(),
  foco: z.string().max(80).default("Trabalho e Projetos"),
  bio: z.string().max(140).default(""),
  tema_avatar: z.enum(TEMAS_AVATAR).default("sapphire"),
  fuso_horario: z.string().max(64).nullable().optional(),
});

export const esquemaAlterarSenha = z.object({
  senha_atual: z.string().min(1, "Informe a senha atual").max(128),
  nova_senha: z.string().min(6, "A senha deve ter pelo menos 6 caracteres").max(128),
});

export const esquemaAlterarPerguntaSecreta = z.object({
  senha_atual: z.string().min(1, "Informe a senha atual").max(128),
  pergunta_secreta: z
    .string()
    .min(3, "Informe uma pergunta secreta com pelo menos 3 caracteres")
    .max(200),
  resposta_secreta: z.string().min(1, "Informe a nova resposta da pergunta secreta").max(200),
});

export const esquemaAtualizarPreferencias = z.object({
  notificar_lembretes: z.boolean().default(true),
  modo_nao_perturbe: z.boolean().default(false),
  antecedencia_minutos: z.number().int().min(0).max(120).default(15),
  som_notificacao: z.string().max(20).default("suave"),
  tela_inicial: z.string().max(60).default("Agenda por Horários"),
  inicio_semana: z.enum(["segunda", "domingo"]).default("segunda"),
  duracao_padrao: z.string().max(20).default("1h"),
  ocultar_calendario: z.boolean().default(false),
  expandir_subtarefas: z.boolean().default(true),
});

export const esquemaApagarConta = z.object({
  confirmacao: z.string(),
});
