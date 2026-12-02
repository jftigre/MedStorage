import { Header } from "@/components/layout/header";
import { LoginForm } from "@/components/forms/login-form";

export default function LoginPage() {
  return (
    <>
      <Header />
      <main className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-md items-center px-4 py-12">
        <section
          aria-labelledby="login-titulo"
          className="w-full rounded-lg border border-teal-100 bg-white p-6 shadow-sm sm:p-8"
        >
          <header className="mb-6 text-center">
            <h1 id="login-titulo" className="text-3xl font-bold text-ink">
              Entrar
            </h1>
            <p className="mt-2 text-sm text-slate-700">
              Acesse sua conta para gerenciar seus medicamentos.
            </p>
          </header>

          <LoginForm />

          <footer className="mt-6 border-t border-slate-200 pt-4">
            <p className="text-center text-xs leading-5 text-slate-600">
              Aviso: O MedStorage é uma ferramenta de organização pessoal e não
              substitui a prescrição ou orientação médica.
            </p>
          </footer>
        </section>
      </main>
    </>
  );
}
