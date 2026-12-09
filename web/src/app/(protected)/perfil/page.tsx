import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PerfilForm } from "@/components/forms/perfil-form";
import { LogoutButton } from "@/components/layout/logout-button";

export default function PerfilPage() {
  return (
    <section
      aria-labelledby="perfil-titulo"
      className="mx-auto max-w-3xl rounded-lg border border-teal-100 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-teal-100 pb-5">
        <div>
          <h1 id="perfil-titulo" className="text-3xl font-bold text-ink">
            Meu perfil
          </h1>
          <p className="mt-1 text-sm text-slate-700">
            Consulte e atualize seus dados pessoais e o contato de emergência.
          </p>
        </div>

        <LogoutButton />
      </div>

      <PerfilForm />

      <div className="mt-6 border-t border-slate-200 pt-5">
        <Link
          href="/dashboard"
          className="inline-flex min-h-11 items-center gap-2 rounded-md border border-teal-700 px-4 py-2 text-sm font-semibold text-teal-800 transition hover:bg-teal-50 focus:outline-none focus:ring-4 focus:ring-teal-100"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          <span>Voltar ao início</span>
        </Link>
      </div>
    </section>
  );
}
