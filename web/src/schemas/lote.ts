import { z } from "zod";
import { REGEX_DATA_ISO } from "./regex";

function isDataReal(value: string): boolean {
  if (!REGEX_DATA_ISO.test(value)) {
    return false;
  }

  const [yearText, monthText, dayText] = value.split("-");
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);

  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export const loteSchema = z.object({
  validade: z
    .string()
    .regex(REGEX_DATA_ISO, "Informe a validade no formato AAAA-MM-DD.")
    .refine(isDataReal, "Informe uma data de validade válida."),
  quantidade: z.coerce
    .number({ error: "Informe um número válido." })
    .int("Deve ser um número inteiro.")
    .positive("Deve ser maior que zero."),
  preco_pago: z.coerce
    .number({ error: "Informe um número válido." })
    .min(0, "O preço não pode ser negativo."),
  local_compra: z
    .string()
    .trim()
    .min(1, "Informe o local de compra."),
  em_promocao: z.boolean().default(false),
});

export type LoteInput = z.infer<typeof loteSchema>;
