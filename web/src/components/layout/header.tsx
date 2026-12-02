"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/auth-context";
import { usePerfil } from "@/hooks/queries/use-perfil";
import { LogoutButton } from "@/components/layout/logout-button";

export function Header() {
  const { user } = useAuth();
  const { data: perfil } = usePerfil(Boolean(user));
  const displayName = perfil?.nome || user?.nome || "Perfil";

  return (
    <header className="border-b border-teal-100 bg-white">
      <nav
        aria-label="Navegação principal"
        className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4"
      >
        <Link
          href={user ? "/dashboard" : "/"}
          className="font-display text-xl font-bold text-teal-800"
        >
          💊 MedStorage
        </Link>

        {user ? (
          <div className="flex flex-wrap items-center gap-3 text-sm font-semibold">
            <Link href="/dashboard" className="hover:text-teal-800">
              Dashboard
            </Link>
            <Link href="/medicamentos" className="hover:text-teal-800">
              Medicamentos
            </Link>
            <Link href="/alertas" className="hover:text-teal-800">
              Alertas
            </Link>
            <Link href="/simulador" className="hover:text-teal-800">
              Simulador
            </Link>
            <Link href="/perfil" className="text-teal-800 hover:underline">
              {displayName}
            </Link>
            <LogoutButton />
          </div>
        ) : (
          <div className="flex items-center gap-3 text-sm font-semibold">
            <Link href="/apresentacao" className="hover:text-teal-800">
              Apresentação
            </Link>
            <Link
              href="/login"
              className="rounded-md bg-teal-700 px-3 py-2 text-white hover:bg-teal-800"
            >
              Entrar
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}
