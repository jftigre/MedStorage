import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthContextValue, AuthUser } from "@/contexts/auth-context";
import type { PerfilUsuario } from "@/types/perfil";

const mockUseAuth = vi.fn<() => AuthContextValue>();
const mockUsePerfil = vi.fn<
  (enabled?: boolean) => { data: PerfilUsuario | undefined }
>();
const mockUsePathname = vi.fn<() => string>();

vi.mock("@/contexts/auth-context", () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock("@/hooks/queries/use-perfil", () => ({
  usePerfil: (enabled?: boolean) => mockUsePerfil(enabled),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => mockUsePathname(),
  useRouter: () => ({
    replace: vi.fn(),
    refresh: vi.fn(),
  }),
}));

vi.mock("@tanstack/react-query", async () => {
  const actual = await vi.importActual<typeof import("@tanstack/react-query")>(
    "@tanstack/react-query"
  );
  return {
    ...actual,
    useQueryClient: () => ({ clear: vi.fn() }),
  };
});

import { Navbar, resolveHeaderDisplayName } from "./navbar";

const SAMPLE_USER: AuthUser = {
  id: "user-1",
  email: "joao@exemplo.com",
  nome: "João Felipe",
  user_metadata: {
    nome: "João Felipe",
  },
};

describe("Navbar e integração de useAuth no cabeçalho (UC16 #180)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUsePathname.mockReturnValue("/dashboard");
    mockUsePerfil.mockReturnValue({ data: undefined });
  });

  it("exibe user.user_metadata.nome no cabeçalho quando autenticado e marca rota ativa", () => {
    mockUseAuth.mockReturnValue({
      user: SAMPLE_USER,
      loading: false,
      hydrated: true,
    });

    const html = renderToStaticMarkup(<Navbar />);

    expect(html).toContain("João Felipe");
    expect(html).toContain("A-");
    expect(html).toContain("A+");
    expect(html).toContain('<nav aria-label="Principal"');
    expect(html).toContain('aria-label="Acessar perfil de João Felipe"');
    expect(html).toMatch(
      /<a[^>]*aria-current="page"[^>]*href="\/dashboard">Dashboard<\/a>/
    );
    expect(html).toContain('aria-expanded="false"');
    expect(mockUsePerfil).toHaveBeenCalledWith(true);
  });

  it("prioriza nome atualizado de usePerfil quando disponível e usa user_metadata.nome como fallback", () => {
    expect(resolveHeaderDisplayName(SAMPLE_USER, "João Atualizado")).toBe(
      "João Atualizado"
    );
    expect(resolveHeaderDisplayName(SAMPLE_USER, "")).toBe("João Felipe");
    expect(
      resolveHeaderDisplayName(
        {
          id: "user-2",
          email: "maria@exemplo.com",
          nome: "maria@exemplo.com",
          user_metadata: {},
        },
        undefined
      )
    ).toBe("maria@exemplo.com");
    expect(resolveHeaderDisplayName(null, undefined)).toBe("Perfil");
  });

  it("exibe indicador acessível de carregamento enquanto a sessão está iniciando", () => {
    mockUseAuth.mockReturnValue({
      user: null,
      loading: true,
      hydrated: false,
    });

    const html = renderToStaticMarkup(<Navbar />);

    expect(html).toContain('role="status"');
    expect(html).toContain("Verificando sessão...");
    expect(html).not.toContain(">Entrar<");
  });

  it("exibe links públicos (Apresentação e Entrar) quando não há sessão ativa", () => {
    mockUsePathname.mockReturnValue("/");
    mockUseAuth.mockReturnValue({
      user: null,
      loading: false,
      hydrated: true,
    });

    const html = renderToStaticMarkup(<Navbar />);

    expect(html).toContain("Apresentação");
    expect(html).toContain("Entrar");
    expect(mockUsePerfil).toHaveBeenCalledWith(false);
  });
});
