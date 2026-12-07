import { ArrowLeft, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { Header } from "@/components/layout/header";

export default function NegadoPage() {
  return (
    <>
      <Header />
      <main className="flex min-h-[65vh] items-center justify-center px-4 py-12 sm:px-6">
        <section
          aria-labelledby="titulo-erro"
          className="w-full max-w-lg rounded-lg border border-teal-100 bg-white p-6 text-center shadow-sm sm:p-10"
        >
          <div
            aria-hidden="true"
            className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-danger-50 text-danger-700 ring-4 ring-danger-100"
          >
            <LockKeyhole className="h-10 w-10" />
          </div>
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-danger-700">
            Erro 403
          </p>
          <h1
            id="titulo-erro"
            className="font-display text-2xl font-bold text-ink sm:text-3xl"
          >
            Acesso proibido
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-700">
            Você não tem permissão para acessar essa página.
          </p>
          <Link
            href="/login"
            className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-teal-700 px-6 py-3 font-semibold text-white transition hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-200"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Retornar ao login
          </Link>
        </section>
      </main>
      <footer className="border-t border-teal-100 bg-white px-4 py-5 text-center text-sm text-slate-700">
        MedStorage — Gerenciamento de medicamentos com segurança.
      </footer>
    </>
  );
}
