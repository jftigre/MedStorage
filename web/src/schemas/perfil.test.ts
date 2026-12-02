import { describe, expect, it } from "vitest";
import { perfilSchema } from "./perfil";

describe("perfilSchema", () => {
  it("aceita perfil completo válido e perfil mínimo sem campos opcionais", () => {
    const completo = perfilSchema.safeParse({
      nome: "Pedro Neto",
      cpf: "123.456.789-00",
      telefone: "(83) 99999-0000",
      telefone_cuidador: "(83) 3222-0000",
    });
    expect(completo.success).toBe(true);

    const minimo = perfilSchema.safeParse({
      nome: "Ana",
      cpf: "",
      telefone: "",
      telefone_cuidador: "",
    });
    expect(minimo.success).toBe(true);
  });

  it("rejeita nome no limite inferior (1 caractere)", () => {
    const result = perfilSchema.safeParse({
      nome: "A",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe(
        "Informe seu nome completo."
      );
    }
  });

  it("rejeita CPF fora do formato esperado", () => {
    const result = perfilSchema.safeParse({
      nome: "Pedro Neto",
      cpf: "12345678900",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe(
        "Informe o CPF no formato 000.000.000-00."
      );
    }
  });

  it("rejeita telefone e telefone do cuidador inválidos", () => {
    const telefoneInvalido = perfilSchema.safeParse({
      nome: "Pedro Neto",
      telefone: "83999990000",
    });

    expect(telefoneInvalido.success).toBe(false);
    if (!telefoneInvalido.success) {
      expect(telefoneInvalido.error.issues[0]?.message).toBe(
        "Informe o telefone no formato (00) 00000-0000."
      );
    }

    const cuidadorInvalido = perfilSchema.safeParse({
      nome: "Pedro Neto",
      telefone_cuidador: "(83) 999-0000",
    });

    expect(cuidadorInvalido.success).toBe(false);
    if (!cuidadorInvalido.success) {
      expect(cuidadorInvalido.error.issues[0]?.message).toBe(
        "Informe o telefone do cuidador no formato (00) 00000-0000."
      );
    }
  });
});
