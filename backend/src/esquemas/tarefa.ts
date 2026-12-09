import { z } from "zod";

export const esquemaSubtarefaEntrada = z.object({
  id: z.string().nullable().optional().default(null),
  titulo: z.string().min(1, "Informe o título da etapa").max(160),
  concluida: z.boolean().default(false),
});

export const esquemaTarefaEntrada = z
  .object({
    titulo: z.string().min(1, "Digite um título para salvar a tarefa").max(120),
    descricao: z.string().max(2000).default(""),
    data_agendada: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida (use AAAA-MM-DD)"),
    dia_todo: z.boolean().default(false),
    horario: z.string().regex(/^\d{2}:\d{2}$/, "Horário inválido (use HH:MM)").optional(),
    duracao: z.string().max(20).default("1h"),
    concluida: z.boolean().default(false),
    subtarefas: z.array(esquemaSubtarefaEntrada).default([]),
  })
  .superRefine((dados, ctx) => {
    if (!dados.dia_todo && !dados.horario) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["horario"],
        message: "Horário inválido (use HH:MM)",
      });
    }
  });

export const esquemaQueryAgendaDia = z.object({
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida (use AAAA-MM-DD)"),
  busca: z.string().optional().default(""),
});

export const esquemaQueryCalendario = z.object({
  ano: z.coerce.number().int().min(2000).max(2100),
  mes: z.coerce.number().int().min(1).max(12),
});

export function converterBooleanQuery(valor: unknown): boolean {
  if (typeof valor === "boolean") {
    return valor;
  }
  if (typeof valor === "string") {
    const limpo = valor.trim().toLowerCase();
    return limpo === "true" || limpo === "1";
  }
  return false;
}

export const esquemaQueryGestao = z.object({
  kpi: z.string().optional().default("all"),
  status: z.string().optional().default("all"),
  somente_compostas: z.unknown().optional().transform(converterBooleanQuery),
  busca: z.string().optional().default(""),
  ordenacao: z.string().optional().default("date"),
});

export const esquemaAtualizarSubtarefa = z.object({
  concluida: z.boolean().nullable().optional(),
});
