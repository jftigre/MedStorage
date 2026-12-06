/**
 * Definição centralizada das rotas protegidas e públicas do MedStorage.
 *
 * Mantém a regra de controle de acesso da seção 9 do AGENTS.md sem acoplar
 * diretamente ao runtime do middleware ou ao cliente Supabase.
 */

export const ROTA_INICIAL = "/" as const;
export const ROTA_LOGIN = "/login" as const;
export const ROTA_CADASTRO = "/cadastro" as const;
export const ROTA_DASHBOARD = "/dashboard" as const;

export const ROTAS_PROTEGIDAS = [
  "/dashboard",
  "/medicamentos",
  "/simulador",
  "/alertas",
  "/perfil",
] as const;

export const ROTAS_AUTENTICACAO = [ROTA_LOGIN, ROTA_CADASTRO] as const;

export const ROTAS_PUBLICAS = [
  ROTA_INICIAL,
  "/apresentacao",
  ROTA_LOGIN,
  ROTA_CADASTRO,
  "/acesso-negado",
] as const;

export type RotaProtegida = (typeof ROTAS_PROTEGIDAS)[number];
export type RotaAutenticacao = (typeof ROTAS_AUTENTICACAO)[number];
export type RotaPublica = (typeof ROTAS_PUBLICAS)[number];

function normalizarPathname(pathname: string): string {
  if (!pathname) {
    return ROTA_INICIAL;
  }
  const semQuery = pathname.split("?")[0]?.split("#")[0] ?? pathname;
  if (semQuery.length > 1 && semQuery.endsWith("/")) {
    return semQuery.slice(0, -1);
  }
  return semQuery;
}

function correspondeAoPrefixo(pathname: string, prefixo: string): boolean {
  const normalizado = normalizarPathname(pathname);
  if (prefixo === ROTA_INICIAL) {
    return normalizado === ROTA_INICIAL;
  }
  return normalizado === prefixo || normalizado.startsWith(`${prefixo}/`);
}

/**
 * Indica se o caminho exige sessão autenticada.
 * Cobre rotas exatas e sub-rotas (ex.: `/medicamentos/novo` e `/medicamentos/[id]/editar`).
 */
export function isRotaProtegida(pathname: string): boolean {
  return ROTAS_PROTEGIDAS.some((rota) => correspondeAoPrefixo(pathname, rota));
}

/**
 * Indica se o caminho é uma tela exclusiva de entrada (`/login` ou `/cadastro`).
 */
export function isRotaAutenticacao(pathname: string): boolean {
  return ROTAS_AUTENTICACAO.some((rota) => correspondeAoPrefixo(pathname, rota));
}

/**
 * Indica se o caminho é explicitamente público.
 */
export function isRotaPublica(pathname: string): boolean {
  return ROTAS_PUBLICAS.some((rota) => correspondeAoPrefixo(pathname, rota));
}

/**
 * Resolve o destino de redirecionamento para um dado pathname e estado de sessão,
 * retornando `null` quando o acesso deve prosseguir normalmente.
 */
export function resolverRedirecionamentoRota(
  pathname: string,
  autenticado: boolean
): string | null {
  if (!autenticado && isRotaProtegida(pathname)) {
    return ROTA_LOGIN;
  }

  if (autenticado && isRotaAutenticacao(pathname)) {
    return ROTA_DASHBOARD;
  }

  return null;
}
