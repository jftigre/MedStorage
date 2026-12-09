"use client";

import { Menu, User, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AjusteFonte } from "@/components/layout/ajuste-fonte";
import { LogoutButton } from "@/components/layout/logout-button";
import { type AuthUser, useAuth } from "@/contexts/auth-context";
import { usePerfil } from "@/hooks/queries/use-perfil";

interface NavItem {
  readonly href: string;
  readonly label: string;
}

const NAV_ITEMS_AUTENTICADO: readonly NavItem[] = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/medicamentos", label: "Medicamentos" },
  { href: "/simulador", label: "Simulador" },
  { href: "/alertas", label: "Alertas" },
];

export function resolveHeaderDisplayName(
  user: AuthUser | null,
  perfilNome?: string | null
): string {
  const nomePerfil = perfilNome?.trim();
  if (nomePerfil) {
    return nomePerfil;
  }

  const nomeMetadata = user?.user_metadata.nome?.trim();
  if (nomeMetadata) {
    return nomeMetadata;
  }

  const nomeFallback = user?.nome?.trim();
  if (nomeFallback) {
    return nomeFallback;
  }

  return "Perfil";
}

function isRotaAtiva(pathname: string | null, href: string): boolean {
  if (!pathname) {
    return false;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  // Estado global de sessão (Context API)
  const { user, loading } = useAuth();
  // Estado de dados do servidor (TanStack Query)
  const { data: perfil } = usePerfil(Boolean(user));
  // Estado efêmero local de interface (useState)
  const [menuMobileAberto, setMenuMobileAberto] = useState(false);

  const pathname = usePathname();
  const displayName = resolveHeaderDisplayName(user, perfil?.nome);

  const fecharMenuMobile = () => {
    setMenuMobileAberto(false);
  };

  return (
    <header className="border-b border-teal-100 bg-white">
      <nav
        aria-label="Principal"
        className="mx-auto max-w-7xl px-4 py-3.5 sm:px-6 lg:px-8"
      >
        <div className="flex items-center justify-between gap-4">
          <Link
            href={user ? "/dashboard" : "/"}
            onClick={fecharMenuMobile}
            className="font-display text-xl font-bold text-teal-800 rounded-md px-1 py-1 transition hover:text-teal-900 focus:outline-none focus:ring-4 focus:ring-teal-100"
          >
            💊 MedStorage
          </Link>

          {loading ? (
            <span
              role="status"
              aria-live="polite"
              className="text-sm font-medium text-slate-500"
            >
              Verificando sessão...
            </span>
          ) : user ? (
            <>
              <button
                type="button"
                onClick={() => setMenuMobileAberto((aberto) => !aberto)}
                aria-expanded={menuMobileAberto}
                aria-controls="menu-navegacao-mobile"
                aria-label={
                  menuMobileAberto
                    ? "Fechar menu de navegação"
                    : "Abrir menu de navegação"
                }
                className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-md border border-teal-200 p-2 text-teal-800 transition hover:bg-teal-50 focus:outline-none focus:ring-4 focus:ring-teal-100 md:hidden"
              >
                {menuMobileAberto ? (
                  <X aria-hidden="true" className="h-5 w-5" />
                ) : (
                  <Menu aria-hidden="true" className="h-5 w-5" />
                )}
              </button>

              <div className="hidden md:flex md:flex-wrap md:items-center md:gap-2 text-sm font-semibold">
                {NAV_ITEMS_AUTENTICADO.map(({ href, label }) => {
                  const ativo = isRotaAtiva(pathname, href);
                  return (
                    <Link
                      key={href}
                      href={href}
                      aria-current={ativo ? "page" : undefined}
                      className={`inline-flex min-h-10 items-center rounded-md px-3 py-2 transition focus:outline-none focus:ring-4 focus:ring-teal-100 ${
                        ativo
                          ? "bg-teal-50 font-bold text-teal-900"
                          : "text-slate-700 hover:bg-teal-50/60 hover:text-teal-800"
                      }`}
                    >
                      {label}
                    </Link>
                  );
                })}

                <Link
                  href="/perfil"
                  aria-current={
                    isRotaAtiva(pathname, "/perfil") ? "page" : undefined
                  }
                  aria-label={`Acessar perfil de ${displayName}`}
                  className={`inline-flex min-h-10 items-center gap-1.5 rounded-md border px-3 py-2 transition focus:outline-none focus:ring-4 focus:ring-teal-100 ${
                    isRotaAtiva(pathname, "/perfil")
                      ? "border-teal-700 bg-teal-50 font-bold text-teal-900"
                      : "border-teal-200 bg-teal-50/50 text-teal-800 hover:bg-teal-100/70"
                  }`}
                >
                  <User aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span className="max-w-[12rem] truncate">{displayName}</span>
                </Link>

                <AjusteFonte />
                <LogoutButton />
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3 text-sm font-semibold">
              <Link
                href="/apresentacao"
                aria-current={
                  isRotaAtiva(pathname, "/apresentacao") ? "page" : undefined
                }
                className="inline-flex min-h-10 items-center rounded-md px-3 py-2 text-slate-700 transition hover:bg-teal-50 hover:text-teal-800 focus:outline-none focus:ring-4 focus:ring-teal-100"
              >
                Apresentação
              </Link>
              <Link
                href="/login"
                className="inline-flex min-h-10 items-center rounded-md bg-teal-700 px-4 py-2 text-white transition hover:bg-teal-800 focus:outline-none focus:ring-4 focus:ring-teal-200"
              >
                Entrar
              </Link>
            </div>
          )}
        </div>

        {!loading && user && menuMobileAberto ? (
          <div
            id="menu-navegacao-mobile"
            className="mt-3 flex flex-col gap-2 border-t border-teal-100 pt-3 text-sm font-semibold md:hidden"
          >
            {NAV_ITEMS_AUTENTICADO.map(({ href, label }) => {
              const ativo = isRotaAtiva(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={fecharMenuMobile}
                  aria-current={ativo ? "page" : undefined}
                  className={`inline-flex min-h-11 items-center rounded-md px-3 py-2 transition focus:outline-none focus:ring-4 focus:ring-teal-100 ${
                    ativo
                      ? "bg-teal-50 font-bold text-teal-900"
                      : "text-slate-700 hover:bg-teal-50/60 hover:text-teal-800"
                  }`}
                >
                  {label}
                </Link>
              );
            })}

            <Link
              href="/perfil"
              onClick={fecharMenuMobile}
              aria-current={
                isRotaAtiva(pathname, "/perfil") ? "page" : undefined
              }
              aria-label={`Acessar perfil de ${displayName}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-md border border-teal-200 bg-teal-50/50 px-3 py-2 text-teal-800 transition hover:bg-teal-100/70 focus:outline-none focus:ring-4 focus:ring-teal-100"
            >
              <User aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span className="truncate">{displayName}</span>
            </Link>

            <AjusteFonte />
            <LogoutButton className="w-full justify-center" />
          </div>
        ) : null}
      </nav>
    </header>
  );
}
