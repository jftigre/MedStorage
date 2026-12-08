import type { AuthChangeEvent, Session, User } from "@supabase/supabase-js";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGetCurrentUser = vi.fn<() => Promise<User | null>>();
const mockOnAuthStateChange = vi.fn<
  (cb: (event: AuthChangeEvent, session: Session | null) => void) => () => void
>();

vi.mock("@/services/auth", () => ({
  getCurrentUser: () => mockGetCurrentUser(),
  onAuthStateChange: (
    cb: (event: AuthChangeEvent, session: Session | null) => void
  ) => mockOnAuthStateChange(cb),
}));

import {
  AuthContext,
  AuthProvider,
  mapSupabaseUser,
  syncAuthSession,
  USE_AUTH_OUTSIDE_PROVIDER_ERROR,
  useAuth,
} from "./auth-context";

function buildSupabaseUser(overrides: Partial<User> = {}): User {
  return {
    id: "user-123",
    app_metadata: {},
    user_metadata: {
      nome: "  João Tigre  ",
      senha: "nao-deve-vazar-no-estado",
      password: "secret-password",
    },
    aud: "authenticated",
    created_at: "2026-12-01T00:00:00Z",
    email: "joao@exemplo.com",
    ...overrides,
  };
}

function SessionConsumerProbe() {
  const { user, loading, hydrated } = useAuth();
  return (
    <span data-loading={String(loading)} data-hydrated={String(hydrated)}>
      {user ? `${user.nome}|${user.user_metadata.nome ?? ""}` : "anonimo"}
    </span>
  );
}

describe("useAuth e AuthProvider (UC16)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetCurrentUser.mockResolvedValue(null);
    mockOnAuthStateChange.mockReturnValue(() => {});
  });

  it("lança erro explícito quando useAuth é chamado fora de AuthProvider", () => {
    expect(() => renderToStaticMarkup(<SessionConsumerProbe />)).toThrow(
      USE_AUTH_OUTSIDE_PROVIDER_ERROR
    );
  });

  it("fornece estado inicial tipado (loading=true, user=null) dentro de AuthProvider", () => {
    const html = renderToStaticMarkup(
      <AuthProvider>
        <SessionConsumerProbe />
      </AuthProvider>
    );

    expect(html).toContain('data-loading="true"');
    expect(html).toContain('data-hydrated="false"');
    expect(html).toContain(">anonimo<");
  });

  it("propaga usuário autenticado via AuthContext para consumidores useAuth()", () => {
    const mapped = mapSupabaseUser(buildSupabaseUser());
    const html = renderToStaticMarkup(
      <AuthContext.Provider
        value={{ user: mapped, loading: false, hydrated: true }}
      >
        <SessionConsumerProbe />
      </AuthContext.Provider>
    );

    expect(html).toContain('data-loading="false"');
    expect(html).toContain('data-hydrated="true"');
    expect(html).toContain(">João Tigre|João Tigre<");
  });

  it("higieniza dados do usuário sem manter senha ou tokens no estado", () => {
    const mapped = mapSupabaseUser(buildSupabaseUser());

    expect(mapped).toEqual({
      id: "user-123",
      email: "joao@exemplo.com",
      nome: "João Tigre",
      user_metadata: { nome: "João Tigre" },
    });
    expect("senha" in (mapped ?? {})).toBe(false);
    expect("password" in (mapped ?? {})).toBe(false);
    expect("senha" in (mapped?.user_metadata ?? {})).toBe(false);
    expect("password" in (mapped?.user_metadata ?? {})).toBe(false);
  });

  it("usa e-mail como fallback de nome quando user_metadata.nome está ausente", () => {
    const mapped = mapSupabaseUser(buildSupabaseUser({ user_metadata: {} }));

    expect(mapped).toEqual({
      id: "user-123",
      email: "joao@exemplo.com",
      nome: "joao@exemplo.com",
      user_metadata: {},
    });
    expect(mapSupabaseUser(null)).toBeNull();
  });

  it("sincroniza login/logout via onAuthStateChange, limpa cache em SIGNED_OUT e faz unsubscribe", async () => {
    let capturedListener:
      | ((event: AuthChangeEvent, session: Session | null) => void)
      | undefined;
    const mockUnsubscribe = vi.fn();

    mockGetCurrentUser.mockResolvedValue(buildSupabaseUser());
    mockOnAuthStateChange.mockImplementation((cb) => {
      capturedListener = cb;
      return mockUnsubscribe;
    });

    const onUserResolved = vi.fn();
    const onSignedOut = vi.fn();

    const cleanup = syncAuthSession({ onUserResolved, onSignedOut });

    await Promise.resolve();
    expect(onUserResolved).toHaveBeenLastCalledWith({
      id: "user-123",
      email: "joao@exemplo.com",
      nome: "João Tigre",
      user_metadata: { nome: "João Tigre" },
    });

    const updatedUser = buildSupabaseUser({
      user_metadata: { nome: "Maria Silva" },
    });
    capturedListener?.("USER_UPDATED", { user: updatedUser } as Session);
    expect(onUserResolved).toHaveBeenLastCalledWith({
      id: "user-123",
      email: "joao@exemplo.com",
      nome: "Maria Silva",
      user_metadata: { nome: "Maria Silva" },
    });

    capturedListener?.("SIGNED_OUT", null);
    expect(onSignedOut).toHaveBeenCalledTimes(1);
    expect(onUserResolved).toHaveBeenLastCalledWith(null);

    cleanup();
    expect(mockUnsubscribe).toHaveBeenCalledTimes(1);

    capturedListener?.("SIGNED_IN", { user: updatedUser } as Session);
    expect(onUserResolved).toHaveBeenCalledTimes(3);
  });

  it("evita que resolução tardia de getUser sobrescreva evento explícito de logout", async () => {
    let resolveInitialUser: ((user: User | null) => void) | undefined;
    let capturedListener:
      | ((event: AuthChangeEvent, session: Session | null) => void)
      | undefined;

    mockGetCurrentUser.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveInitialUser = resolve;
        })
    );
    mockOnAuthStateChange.mockImplementation((cb) => {
      capturedListener = cb;
      return () => {};
    });

    const onUserResolved = vi.fn();
    syncAuthSession({ onUserResolved });

    capturedListener?.("SIGNED_OUT", null);
    expect(onUserResolved).toHaveBeenCalledTimes(1);
    expect(onUserResolved).toHaveBeenLastCalledWith(null);

    resolveInitialUser?.(buildSupabaseUser());
    await Promise.resolve();

    expect(onUserResolved).toHaveBeenCalledTimes(1);
  });
});
