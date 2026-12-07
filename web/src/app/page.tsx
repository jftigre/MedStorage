import {
  BellRing,
  CalendarDays,
  CirclePlus,
  LayoutDashboard,
  LogIn,
  Pill,
  ShoppingCart,
} from "lucide-react";
import { AtalhoCard } from "@/components/layout/atalho-card";
import { Header } from "@/components/layout/header";

const pillars = [
  {
    title: "Estoque",
    description:
      "Cadastre seus medicamentos e saiba quanto ainda está disponível em casa.",
    icon: Pill,
  },
  {
    title: "Validade",
    description:
      "Acompanhe os vencimentos e identifique rapidamente os lotes que exigem atenção.",
    icon: CalendarDays,
  },
  {
    title: "Reposição",
    description:
      "Calcule os dias restantes e planeje compras sem deixar o tratamento parar.",
    icon: ShoppingCart,
  },
];

const shortcuts = [
  {
    href: "/login",
    title: "Login",
    description: "Acesse sua conta e continue de onde parou.",
    icon: LogIn,
  },
  {
    href: "/dashboard",
    title: "Dashboard",
    description: "Veja um resumo do seu estoque e dos principais alertas.",
    icon: LayoutDashboard,
  },
  {
    href: "/medicamentos",
    title: "Medicamentos",
    description: "Consulte, filtre e gerencie os medicamentos cadastrados.",
    icon: Pill,
  },
  {
    href: "/medicamentos/novo",
    title: "Cadastrar medicamento",
    description: "Registre nome, dosagem e posologia do seu medicamento.",
    icon: CirclePlus,
  },
  {
    href: "/simulador",
    title: "Simulador",
    description: "Acesse a interface do simulador de compras.",
    icon: ShoppingCart,
  },
  {
    href: "/alertas",
    title: "Alertas",
    description: "Confira avisos de validade e de reposição do estoque.",
    icon: BellRing,
  },
];

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <section className="bg-white px-4 pb-14 pt-16 sm:px-6 sm:pb-20 sm:pt-24">
          <div className="mx-auto max-w-4xl text-center">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-teal-100 px-4 py-2 text-sm font-semibold text-teal-900">
              Mais cuidado, menos desperdício
            </p>
            <h1 className="font-display text-4xl font-bold leading-tight text-ink sm:text-6xl">
              Seus medicamentos organizados em um só lugar
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-700 sm:text-lg">
              O MedStorage ajuda você a acompanhar o estoque, as validades e o
              momento certo de repor seus medicamentos de uso contínuo.
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-6xl gap-5 md:grid-cols-3">
            {pillars.map(({ title, description, icon: Icon }) => (
              <article
                key={title}
                className="rounded-lg border border-teal-100 bg-mist p-6"
              >
                <Icon
                  aria-hidden="true"
                  className="flex h-12 w-12 items-center justify-center rounded-lg bg-teal-100 p-2 text-teal-800"
                />
                <h2 className="mt-5 font-display text-xl font-bold text-ink">
                  {title}
                </h2>
                <p className="mt-2 leading-7 text-slate-700">{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="atalhos-titulo"
          className="px-4 py-14 sm:px-6 sm:py-20"
        >
          <div className="mx-auto max-w-6xl">
            <div className="mb-8">
              <p className="text-sm font-bold uppercase tracking-wide text-teal-800">
                Acesso rápido
              </p>
              <h2
                id="atalhos-titulo"
                className="mt-2 font-display text-3xl font-bold text-ink"
              >
                Explore o MedStorage
              </h2>
              <p className="mt-2 text-slate-700">
                Escolha uma área para começar a organizar sua rotina.
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {shortcuts.map((shortcut) => (
                <AtalhoCard key={shortcut.href} {...shortcut} />
              ))}
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t border-teal-100 bg-white px-4 py-6 text-center text-sm text-slate-600">
        <p>MedStorage &bull; Controle pessoal de medicamentos</p>
      </footer>
    </>
  );
}
