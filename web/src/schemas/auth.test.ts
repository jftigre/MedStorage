import { describe, expect, it } from "vitest";
import { cadastroSchema, loginSchema } from "./auth";

describe("loginSchema", () => {
  it("aceita credenciais válidas no limite mínimo de senha (6 caracteres)", () => {
    const result = loginSchema.safeParse({
      email: "  usuario@exemplo.com  ",
      senha: "123456",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("usuario@exemplo.com");
    }
  });

  it("rejeita e-mail inválido com mensagem em português", () => {
    const result = loginSchema.safeParse({
      email: "email-invalido",
      senha: "123456",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("Informe um e-mail válido.");
    }
  });

  it("rejeita senha com menos de 6 caracteres (limite 5)", () => {
    const result = loginSchema.safeParse({
      email: "usuario@exemplo.com",
      senha: "12345",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe(
        "A senha deve ter no mínimo 6 caracteres."
      );
    }
  });
});

describe("cadastroSchema", () => {
  it("aceita cadastro válido com nome de 2 caracteres e senha de 6", () => {
    const result = cadastroSchema.safeParse({
      nome: "Li",
      email: "li@exemplo.com",
      senha: "abcdef",
      confirmarSenha: "abcdef",
    });

    expect(result.success).toBe(true);
  });

  it("rejeita nome com menos de 2 caracteres", () => {
    const result = cadastroSchema.safeParse({
      nome: "A",
      email: "a@exemplo.com",
      senha: "abcdef",
      confirmarSenha: "abcdef",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe(
        "Informe seu nome completo."
      );
    }
  });

  it("rejeita quando senha e confirmação não coincidem", () => {
    const result = cadastroSchema.safeParse({
      nome: "Maria Silva",
      email: "maria@exemplo.com",
      senha: "abcdef",
      confirmarSenha: "abcdeg",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(["confirmarSenha"]);
      expect(result.error.issues[0]?.message).toBe(
        "As senhas precisam ser iguais."
      );
    }
  });
});
