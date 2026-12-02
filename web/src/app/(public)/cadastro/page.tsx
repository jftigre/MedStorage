import { Header } from "@/components/layout/header";
import { CadastroForm } from "@/components/forms/cadastro-form";

export default function CadastroPage() {
  return (
    <>
      <Header />
      <main className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-md items-center px-4 py-12">
        <section
          aria-labelledby="cadastro-titulo"
          className="w-full rounded-lg border border-teal-100 bg-white p-6 shadow-sm sm:p-8"
        >
          <header className="mb-6 text-center">
            <h1 id="cadastro-titulo" className="text-3xl font-bold text-ink">
              Criar conta
            </h1>
            <p className="mt-2 text-sm text-slate-700">
              Cadastre-se para organizar seus medicamentos.
            </p>
          </header>

          <CadastroForm />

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
