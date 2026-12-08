import { beforeEach, describe, expect, it, vi } from "vitest";

const mockSignUp = vi.fn();
const mockSignInWithPassword = vi.fn();
const mockSignOut = vi.fn();
const mockGetUser = vi.fn();
const mockOnAuthStateChange = vi.fn();
const mockHasSupabaseEnv = vi.fn(() => true);

vi.mock("@/lib/supabase/client", () => ({
  hasSupabaseEnv: () => mockHasSupabaseEnv(),
  createClient: () => ({
    auth: {
      signUp: mockSignUp,
      signInWithPassword: mockSignInWithPassword,
      signOut: mockSignOut,
      getUser: mockGetUser,
      onAuthStateChange: mockOnAuthStateChange,
    },
  }),
}));

import {
  getCurrentUser,
  mapAuthErrorMessage,
  onAuthStateChange,
  signIn,
  signOut,
  signUp,
} from "./auth";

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
});

describe("auth service - signIn (UC08)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("autentica usuário com e-mail normalizado e senha", async () => {
    mockSignInWithPassword.mockResolvedValue({
      data: { user: { id: "u1" }, session: { access_token: "tok" } },
      error: null,
    });

    const result = await signIn({
      email: "  pedro@exemplo.com ",
      senha: "segredo123",
    });

    expect(mockSignInWithPassword).toHaveBeenCalledWith({
      email: "pedro@exemplo.com",
      password: "segredo123",
    });
    expect(result.session?.access_token).toBe("tok");
  });

  it("mapeia credenciais inválidas para mensagem em português", async () => {
    mockSignInWithPassword.mockResolvedValue({
      data: { user: null, session: null },
      error: { message: "Invalid login credentials" },
    });

    await expect(
      signIn({ email: "pedro@exemplo.com", senha: "errada" })
    ).rejects.toThrow("E-mail ou senha inválidos.");
  });

  it("traduz mensagens conhecidas do Supabase Auth", () => {
    expect(mapAuthErrorMessage("Email not confirmed")).toBe(
      "Confirme seu e-mail antes de entrar."
    );
  });
});

describe("auth service - signOut (UC09)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("encerra a sessão no Supabase Auth sem erros", async () => {
    mockSignOut.mockResolvedValue({ error: null });

    await expect(signOut()).resolves.toBeUndefined();
    expect(mockSignOut).toHaveBeenCalledTimes(1);
  });

  it("lança erro traduzido caso o logout falhe", async () => {
    mockSignOut.mockResolvedValue({
      error: { message: "Falha ao encerrar sessão" },
    });

    await expect(signOut()).rejects.toThrow("Falha ao encerrar sessão");
  });
});

describe("auth service - sessão e eventos (UC16)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockHasSupabaseEnv.mockReturnValue(true);
  });

  it("retorna o usuário autenticado atual via getUser()", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "u1", email: "joao@exemplo.com" } },
      error: null,
    });

    const user = await getCurrentUser();
    expect(mockGetUser).toHaveBeenCalledTimes(1);
    expect(user).toEqual({ id: "u1", email: "joao@exemplo.com" });
  });

  it("retorna null quando variáveis do Supabase não estão configuradas", async () => {
    mockHasSupabaseEnv.mockReturnValue(false);

    const user = await getCurrentUser();
    const unsubscribe = onAuthStateChange(vi.fn());

    expect(user).toBeNull();
    expect(mockGetUser).not.toHaveBeenCalled();
    expect(mockOnAuthStateChange).not.toHaveBeenCalled();
    expect(() => unsubscribe()).not.toThrow();
  });

  it("registra listener em onAuthStateChange e expõe função de unsubscribe", () => {
    const mockUnsubscribe = vi.fn();
    mockOnAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: mockUnsubscribe } },
    });

    const callback = vi.fn();
    const unsubscribe = onAuthStateChange(callback);

    expect(mockOnAuthStateChange).toHaveBeenCalledWith(callback);
    unsubscribe();
    expect(mockUnsubscribe).toHaveBeenCalledTimes(1);
  });
});
