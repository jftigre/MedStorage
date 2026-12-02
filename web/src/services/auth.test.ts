import { beforeEach, describe, expect, it, vi } from "vitest";

const mockSignUp = vi.fn();

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      signUp: mockSignUp,
    },
  }),
}));

import { mapAuthErrorMessage, signUp } from "./auth";

describe("auth service - signUp (UC07)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("cadastra usuário com nome nos metadados", async () => {
    mockSignUp.mockResolvedValue({
      data: { user: { id: "u1", identities: [{ id: "i1" }] }, session: null },
      error: null,
    });

    const result = await signUp({
      nome: "  Pedro Neto  ",
      email: "  pedro@exemplo.com ",
      senha: "segredo123",
    });

    expect(mockSignUp).toHaveBeenCalledWith({
      email: "pedro@exemplo.com",
      password: "segredo123",
      options: { data: { nome: "Pedro Neto" } },
    });
    expect(result.user?.id).toBe("u1");
  });

  it("mapeia erro de e-mail duplicado para mensagem clara em português", async () => {
    mockSignUp.mockResolvedValue({
      data: { user: null, session: null },
      error: { message: "User already registered" },
    });

    await expect(
      signUp({ nome: "Pedro", email: "pedro@exemplo.com", senha: "segredo123" })
    ).rejects.toThrow("E-mail já cadastrado.");
  });

  it("detecta e-mail já cadastrado quando identities retorna vazio", async () => {
    mockSignUp.mockResolvedValue({
      data: { user: { id: "u1", identities: [] }, session: null },
      error: null,
    });

    await expect(
      signUp({ nome: "Pedro", email: "pedro@exemplo.com", senha: "segredo123" })
    ).rejects.toThrow("E-mail já cadastrado.");
  });

  it("traduz mensagens conhecidas do Supabase Auth", () => {
    expect(mapAuthErrorMessage("Invalid login credentials")).toBe(
      "E-mail ou senha inválidos."
    );
    expect(mapAuthErrorMessage("Email not confirmed")).toBe(
      "Confirme seu e-mail antes de entrar."
    );
  });
});
