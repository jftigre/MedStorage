import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

interface CookieToSet {
  name: string;
  value: string;
  options?: {
    path?: string;
    httpOnly?: boolean;
    maxAge?: number;
  };
}

interface CapturedCookiesAdapter {
  getAll: () => Array<{ name: string; value: string }>;
  setAll: (cookiesToSet: CookieToSet[]) => void;
}

const mockGetUser = vi.fn();
const mockGetSession = vi.fn();
let lastCookiesAdapter: CapturedCookiesAdapter | null = null;

vi.mock("@supabase/ssr", () => ({
  createServerClient: vi.fn(
    (
      _url: string,
      _anonKey: string,
      options: { cookies: CapturedCookiesAdapter }
    ) => {
      lastCookiesAdapter = options.cookies;
      return {
        auth: {
          getUser: mockGetUser,
          getSession: mockGetSession,
        },
      };
    }
  ),
}));

import { createServerClient } from "@supabase/ssr";
import { config, middleware } from "./middleware";

const ORIGINAL_ENV = { ...process.env };

function buildRequest(pathname: string, cookieHeader?: string): NextRequest {
  const headers = new Headers();
  if (cookieHeader) {
    headers.set("cookie", cookieHeader);
  }
  return new NextRequest(new URL(pathname, "http://localhost:3000"), {
    headers,
  });
}

describe("middleware SSR de proteção de rotas (UC10 #159 / #161)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    lastCookiesAdapter = null;
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://projeto-teste.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key-teste";
  });

  afterEach(() => {
    process.env = { ...ORIGINAL_ENV };
  });

  it("valida sessão no servidor exclusivamente com supabase.auth.getUser()", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-1", email: "joao@exemplo.com" } },
      error: null,
    });

    const response = await middleware(
      buildRequest("/dashboard", "sb-access-token=abc")
    );

    expect(createServerClient).toHaveBeenCalledWith(
      "https://projeto-teste.supabase.co",
      "anon-key-teste",
      expect.any(Object)
    );
    expect(mockGetUser).toHaveBeenCalledTimes(1);
    expect(mockGetSession).not.toHaveBeenCalled();
    expect(lastCookiesAdapter?.getAll()).toEqual([
      { name: "sb-access-token", value: "abc" },
    ]);
    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
  });

  it.each([
    "/dashboard",
    "/medicamentos",
    "/medicamentos/novo",
    "/medicamentos/med-123/editar",
    "/simulador",
    "/alertas",
    "/perfil",
  ])(
    "redireciona visitante sem sessão em %s para /login",
    async (rotaProtegida) => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
        error: null,
      });

      const response = await middleware(buildRequest(rotaProtegida));

      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe(
        "http://localhost:3000/login"
      );
    }
  );

  it.each(["/", "/apresentacao", "/acesso-negado", "/login", "/cadastro"])(
    "permite acesso sem sessão à rota pública %s",
    async (rotaPublica) => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
        error: null,
      });

      const response = await middleware(buildRequest(rotaPublica));

      expect(response.status).toBe(200);
      expect(response.headers.get("location")).toBeNull();
    }
  );

  it.each(["/login", "/cadastro"])(
    "redireciona usuário autenticado em %s para /dashboard",
    async (rotaAutenticacao) => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: "user-1", email: "joao@exemplo.com" } },
        error: null,
      });

      const response = await middleware(buildRequest(rotaAutenticacao));

      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe(
        "http://localhost:3000/dashboard"
      );
    }
  );

  it.each([
    "/dashboard",
    "/medicamentos",
    "/medicamentos/novo",
    "/medicamentos/med-123/editar",
    "/simulador",
    "/alertas",
    "/perfil",
    "/",
    "/apresentacao",
    "/acesso-negado",
  ])(
    "permite acesso de usuário autenticado a %s sem redirecionar",
    async (rotaPermitida) => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: "user-1", email: "joao@exemplo.com" } },
        error: null,
      });

      const response = await middleware(buildRequest(rotaPermitida));

      expect(response.status).toBe(200);
      expect(response.headers.get("location")).toBeNull();
    }
  );

  it("preserva cookies gravados pelo updateSession tanto em passagem direta quanto em redirect", async () => {
    mockGetUser.mockImplementationOnce(async () => {
      lastCookiesAdapter?.setAll([
        {
          name: "sb-projeto-auth-token",
          value: "",
          options: { path: "/", maxAge: 0, httpOnly: true },
        },
      ]);
      return { data: { user: null }, error: null };
    });

    const redirectResponse = await middleware(buildRequest("/dashboard"));
    expect(redirectResponse.status).toBe(307);
    expect(redirectResponse.headers.get("location")).toBe(
      "http://localhost:3000/login"
    );
    expect(redirectResponse.cookies.get("sb-projeto-auth-token")?.value).toBe(
      ""
    );

    mockGetUser.mockImplementationOnce(async () => {
      lastCookiesAdapter?.setAll([
        {
          name: "sb-projeto-auth-token",
          value: "token-renovado",
          options: { path: "/", httpOnly: true },
        },
      ]);
      return {
        data: { user: { id: "user-1", email: "joao@exemplo.com" } },
        error: null,
      };
    });

    const okResponse = await middleware(buildRequest("/dashboard"));
    expect(okResponse.status).toBe(200);
    expect(okResponse.cookies.get("sb-projeto-auth-token")?.value).toBe(
      "token-renovado"
    );
  });

  it("bloqueia rotas protegidas quando variáveis públicas do Supabase estão ausentes", async () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    const blocked = await middleware(buildRequest("/perfil"));
    expect(blocked.status).toBe(307);
    expect(blocked.headers.get("location")).toBe(
      "http://localhost:3000/login"
    );

    const allowed = await middleware(buildRequest("/apresentacao"));
    expect(allowed.status).toBe(200);
    expect(createServerClient).not.toHaveBeenCalled();
  });

  it("define matcher que cobre páginas e exclui assets internos e imagens estáticas", () => {
    expect(config.matcher).toHaveLength(1);
    const pattern = new RegExp(`^${config.matcher[0]}$`);

    expect(pattern.test("/")).toBe(true);
    expect(pattern.test("/dashboard")).toBe(true);
    expect(pattern.test("/medicamentos/123/editar")).toBe(true);
    expect(pattern.test("/login")).toBe(true);

    expect(pattern.test("/_next/static/chunks/main.js")).toBe(false);
    expect(pattern.test("/_next/image")).toBe(false);
    expect(pattern.test("/favicon.ico")).toBe(false);
    expect(pattern.test("/preview.png")).toBe(false);
    expect(pattern.test("/logo.svg")).toBe(false);
    expect(pattern.test("/foto.jpg")).toBe(false);
  });
});
