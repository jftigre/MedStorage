import { describe, expect, it } from "vitest";
import {
  isRotaAutenticacao,
  isRotaProtegida,
  isRotaPublica,
  resolverRedirecionamentoRota,
  ROTA_DASHBOARD,
  ROTA_LOGIN,
  ROTAS_AUTENTICACAO,
  ROTAS_PROTEGIDAS,
  ROTAS_PUBLICAS,
} from "./rotas";

describe("rotas protegidas e públicas (UC10 #160)", () => {
  it("expõe a lista exata de prefixos protegidos do sistema", () => {
    expect(ROTAS_PROTEGIDAS).toEqual([
      "/dashboard",
      "/medicamentos",
      "/simulador",
      "/alertas",
      "/perfil",
    ]);
    expect(ROTAS_AUTENTICACAO).toEqual(["/login", "/cadastro"]);
    expect(ROTAS_PUBLICAS).toEqual([
      "/",
      "/apresentacao",
      "/login",
      "/cadastro",
      "/acesso-negado",
    ]);
  });

  it("identifica rotas protegidas exatas, sub-rotas e evita falso positivo por prefixo parcial", () => {
    expect(isRotaProtegida("/dashboard")).toBe(true);
    expect(isRotaProtegida("/dashboard/")).toBe(true);
    expect(isRotaProtegida("/medicamentos")).toBe(true);
    expect(isRotaProtegida("/medicamentos/novo")).toBe(true);
    expect(isRotaProtegida("/medicamentos/med-123/editar")).toBe(true);
    expect(isRotaProtegida("/simulador")).toBe(true);
    expect(isRotaProtegida("/alertas")).toBe(true);
    expect(isRotaProtegida("/perfil")).toBe(true);

    expect(isRotaProtegida("/")).toBe(false);
    expect(isRotaProtegida("/apresentacao")).toBe(false);
    expect(isRotaProtegida("/login")).toBe(false);
    expect(isRotaProtegida("/cadastro")).toBe(false);
    expect(isRotaProtegida("/acesso-negado")).toBe(false);
    expect(isRotaProtegida("/dashboard-publico")).toBe(false);
  });

  it("identifica rotas de autenticação e rotas públicas corretamente", () => {
    expect(isRotaAutenticacao("/login")).toBe(true);
    expect(isRotaAutenticacao("/cadastro")).toBe(true);
    expect(isRotaAutenticacao("/dashboard")).toBe(false);

    expect(isRotaPublica("/")).toBe(true);
    expect(isRotaPublica("/apresentacao")).toBe(true);
    expect(isRotaPublica("/acesso-negado")).toBe(true);
    expect(isRotaPublica("/login")).toBe(true);
    expect(isRotaPublica("/cadastro")).toBe(true);
    expect(isRotaPublica("/medicamentos")).toBe(false);
  });

  it("resolve redirecionamentos sem sessão para /login e com sessão em auth para /dashboard", () => {
    expect(resolverRedirecionamentoRota("/dashboard", false)).toBe(ROTA_LOGIN);
    expect(resolverRedirecionamentoRota("/medicamentos/novo", false)).toBe(
      ROTA_LOGIN
    );
    expect(resolverRedirecionamentoRota("/perfil", false)).toBe(ROTA_LOGIN);
    expect(resolverRedirecionamentoRota("/", false)).toBeNull();
    expect(resolverRedirecionamentoRota("/apresentacao", false)).toBeNull();
    expect(resolverRedirecionamentoRota("/acesso-negado", false)).toBeNull();
    expect(resolverRedirecionamentoRota("/login", false)).toBeNull();

    expect(resolverRedirecionamentoRota("/login", true)).toBe(ROTA_DASHBOARD);
    expect(resolverRedirecionamentoRota("/cadastro", true)).toBe(ROTA_DASHBOARD);
    expect(resolverRedirecionamentoRota("/dashboard", true)).toBeNull();
    expect(resolverRedirecionamentoRota("/medicamentos/1/editar", true)).toBeNull();
    expect(resolverRedirecionamentoRota("/", true)).toBeNull();
  });
});
