import { z } from "zod";
import { REGEX_CPF, REGEX_TELEFONE } from "./regex";

export const perfilSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(2, "Informe seu nome completo."),
  cpf: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || REGEX_CPF.test(value),
      "Informe o CPF no formato 000.000.000-00."
    )
    .optional(),
  telefone: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || REGEX_TELEFONE.test(value),
      "Informe o telefone no formato (00) 00000-0000."
    )
    .optional(),
  telefone_cuidador: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || REGEX_TELEFONE.test(value),
      "Informe o telefone do cuidador no formato (00) 00000-0000."
    )
    .optional(),
});

export type PerfilInput = z.infer<typeof perfilSchema>;
