import { z } from "zod";

export const medicamentoSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(1, "Nome é obrigatório."),
  dosagem: z
    .string()
    .trim()
    .min(1, "Dosagem é obrigatória."),
  forma: z
    .string()
    .trim()
    .min(1, "Forma farmacêutica é obrigatória."),
  finalidade: z
    .string()
    .trim()
    .optional(),
  comprimidos_por_dose: z.coerce
    .number({ error: "Informe um número válido." })
    .positive("Deve ser maior que zero."),
  doses_por_dia: z.coerce
    .number({ error: "Informe um número válido." })
    .int("Deve ser um número inteiro.")
    .positive("Deve ser maior que zero."),
  estoque_minimo_dias: z.coerce
    .number({ error: "Informe um número válido." })
    .int("Deve ser um número inteiro.")
    .positive("Deve ser maior que zero."),
});

export type MedicamentoInput = z.infer<typeof medicamentoSchema>;
