"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { signOut } from "@/services/auth";

export interface LogoutButtonProps {
  className?: string;
}

export function LogoutButton({ className = "" }: LogoutButtonProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [pending, setPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLogout = async () => {
    if (pending) return;
    setPending(true);
    setErrorMessage(null);
    try {
      await signOut();
      queryClient.clear();
      router.replace("/login");
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Não foi possível encerrar a sessão. Tente novamente."
      );
      setPending(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleLogout}
        disabled={pending}
        aria-label="Sair da conta"
        className={`inline-flex min-h-10 items-center gap-1.5 rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-ink transition hover:bg-teal-50 focus:outline-none focus:ring-4 focus:ring-teal-100 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      >
        <LogOut aria-hidden="true" className="h-4 w-4" />
        <span>{pending ? "Saindo..." : "Sair"}</span>
      </button>
      {errorMessage ? (
        <p role="alert" className="text-sm font-medium text-danger-800">
          {errorMessage}
        </p>
      ) : null}
    </>
  );
}
