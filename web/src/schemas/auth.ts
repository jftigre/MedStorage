import { z } from "zod";
import { REGEX_EMAIL } from "./regex";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .regex(REGEX_EMAIL, "Informe um e-mail válido."),
  senha: z
    .string()
    .min(6, "A senha deve ter no mínimo 6 caracteres."),
});

export const cadastroSchema = z
  .object({
    nome: z
      .string()
      .trim()
      .min(2, "Informe seu nome completo."),
    email: z
      .string()
      .trim()
      .regex(REGEX_EMAIL, "Informe um e-mail válido."),
    senha: z
      .string()
      .min(6, "A senha deve ter no mínimo 6 caracteres."),
    confirmarSenha: z
      .string()
      .min(1, "Confirme sua senha."),
  })
  .refine((data) => data.senha === data.confirmarSenha, {
    path: ["confirmarSenha"],
    message: "As senhas precisam ser iguais.",
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type CadastroInput = z.infer<typeof cadastroSchema>;
