import {
  ArrowRight,
  ExternalLink,
  PackageCheck,
  ShoppingCart,
  Timer,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/layout/header";

const features = [
  {
    title: "Gestão de Estoque",
    description:
      "Saiba quais medicamentos você tem em casa e mantenha tudo organizado.",
    icon: PackageCheck,
  },
  {
    title: "Alertas de Validade",
    description:
      "Acompanhe os prazos e identifique os lotes que precisam de atenção.",
    icon: Timer,
  },
  {
    title: "Simulador de Compras",
    description:
      "Consulte a interface de simulação de compras; sua lógica ainda está em desenvolvimento.",
    icon: ShoppingCart,
  },
];

const team = [
  {
    name: "Pedro Gomes de Andrade Neto",
    github: "https://github.com/pedro-g-neto",
    linkedin: "https://www.linkedin.com/in/pedrogneto",
    avatar: "https://avatars.githubusercontent.com/u/210925441?v=4",
  },
  {
    name: "João Felipe Fiari Tigre",
    github: "https://github.com/jftigre",
    linkedin: "https://www.linkedin.com/in/joaofelipefiaritigre/",
    avatar: "https://avatars.githubusercontent.com/u/197677541?v=4",
  },
  {
    name: "Felipe Santos de Oliveira Flôr",
    github: "https://github.com/FelipeBlossom",
    linkedin: "https://www.linkedin.com/in/felipe-flor-oliveira/",
    avatar: "https://avatars.githubusercontent.com/u/265695204?v=4",
  },
  {
    name: "Lucas Francelino de Pontes",
    github: "https://github.com/Lucasfrancelinopontes",
    linkedin: "https://www.linkedin.com/in/lucas-francelino-pontes",
    avatar: "https://avatars.githubusercontent.com/u/177571887?v=4",
  },
  {
    name: "Theo Nogueira Virginio",
    github: "https://github.com/jftigre/MedStorage",
    linkedin: "https://www.linkedin.com/",
    avatar: "https://avatars.githubusercontent.com/u/257308296?v=4",
  },
];

export default function ApresentacaoPage() {
  return (
    <>
      <Header />
      <main>
        <header className="px-4 pb-20 pt-16 text-center sm:px-6 sm:pb-28 sm:pt-20">
          <div className="mx-auto max-w-4xl">
            <p className="mb-4 inline-flex rounded-full bg-teal-100 px-4 py-2 text-sm font-semibold text-teal-900">
              Mais cuidado, menos desperdício
            </p>
            <h1 className="font-display text-3xl font-bold leading-tight text-ink sm:text-5xl">
              O controle do seu estoque de medicamentos na palma da mão
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-700 sm:text-lg">
              Organize seus medicamentos, acompanhe as validades e evite compras
              desnecessárias. Mais tranquilidade para cuidar da sua saúde e
              economizar.
            </p>
            <Link
              href="/login"
              className="mt-8 inline-flex min-h-12 items-center justify-center rounded-md bg-teal-700 px-6 py-3 font-semibold text-white transition hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-200"
            >
              Começar a usar agora
              <ArrowRight aria-hidden="true" className="ml-2 h-4 w-4" />
            </Link>
          </div>
        </header>

        <section
          id="funcionalidades"
          aria-labelledby="funcionalidades-titulo"
          className="scroll-mt-24 bg-white px-4 py-16 sm:px-6 sm:py-20"
        >
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
              <p className="text-sm font-bold uppercase tracking-wide text-teal-800">
                Tudo em um só lugar
              </p>
              <h2
                id="funcionalidades-titulo"
                className="mt-2 font-display text-2xl font-bold text-ink sm:text-3xl"
              >
                Cuide melhor do seu estoque
              </h2>
              <p className="mt-3 leading-7 text-slate-700">
                Ferramentas simples para você ter mais controle no dia a dia.
              </p>
            </div>
            <div className="grid gap-5 md:grid-cols-3">
              {features.map(({ title, description, icon: Icon }) => (
                <article
                  key={title}
                  className="rounded-lg border border-teal-100 bg-mist p-6 sm:p-8"
                >
                  <Icon
                    aria-hidden="true"
                    className="h-12 w-12 rounded-lg bg-teal-100 p-3 text-teal-800"
                  />
                  <h3 className="mt-5 font-display text-lg font-bold text-ink">
                    {title}
                  </h3>
                  <p className="mt-2 leading-7 text-slate-700">
                    {description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="equipe"
          aria-labelledby="equipe-titulo"
          className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20"
        >
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
              <p className="text-sm font-bold uppercase tracking-wide text-teal-800">
                Quem somos
              </p>
              <h2
                id="equipe-titulo"
                className="mt-2 font-display text-2xl font-bold text-ink sm:text-3xl"
              >
                Nossa equipe
              </h2>
              <p className="mt-3 leading-7 text-slate-700">
                Conheça as pessoas por trás do MedStorage.
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
              {team.map((member, index) => (
                <article
                  key={member.name}
                  className={`flex flex-col items-center rounded-lg border border-teal-100 bg-white p-6 text-center ${
                    index === 3 ? "lg:col-start-2 lg:col-span-2" : "lg:col-span-2"
                  }`}
                >
                  <Image
                    src={member.avatar}
                    alt={`Foto de ${member.name}`}
                    width={96}
                    height={96}
                    unoptimized
                    className="h-24 w-24 rounded-full object-cover ring-4 ring-teal-50"
                  />
                  <h3 className="mt-4 font-display text-lg font-bold text-ink">
                    {member.name}
                  </h3>
                  <div className="mt-5 flex flex-wrap justify-center gap-3">
                    <a
                      href={member.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-teal-100 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-900 transition hover:bg-teal-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-100"
                    >
                      GitHub
                      <ExternalLink aria-hidden="true" className="h-4 w-4" />
                    </a>
                    <a
                      href={member.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-teal-100 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-900 transition hover:bg-teal-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-100"
                    >
                      LinkedIn
                      <ExternalLink aria-hidden="true" className="h-4 w-4" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-ink px-4 py-8 text-white sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 text-center text-sm leading-6 sm:text-left">
          <p>© 2026 MedStorage. Projeto acadêmico do Instituto Federal da Paraíba.</p>
          <p className="text-slate-200">
            Aviso: o MedStorage é uma ferramenta de apoio e não substitui a
            prescrição e orientação médica.
          </p>
        </div>
      </footer>
    </>
  );
}
