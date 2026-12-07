import {
  CalendarDays,
  Calculator,
  ChevronRight,
  Home,
  Info,
  Lightbulb,
  Minus,
  Pill,
  Plus,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";

export default function SimuladorPage() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-8">
      <header className="space-y-5">
        <nav
          aria-label="Navegação da página"
          className="flex flex-wrap items-center gap-2 text-sm text-slate-600"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-1 transition-colors hover:text-brand-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            <Home aria-hidden="true" className="h-4 w-4" />
            <span>Início</span>
          </Link>
          <ChevronRight aria-hidden="true" className="h-4 w-4" />
          <span>Simulador de compra</span>
          <ChevronRight aria-hidden="true" className="h-4 w-4" />
          <span className="font-semibold text-brand-800">
            Vale a pena comprar?
          </span>
        </nav>

        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Vale a pena comprar?
            </h1>
            <p className="mt-3 max-w-4xl text-lg leading-8 text-slate-700">
              A interface do simulador de compras do MedStorage.
            </p>
          </div>
          <span className="inline-flex self-start items-center gap-2 rounded-full bg-teal-100 px-4 py-2 text-sm font-semibold text-teal-900 lg:self-auto">
            <Pill aria-hidden="true" className="h-4 w-4" />
            Simulador de compras
          </span>
        </div>
      </header>

      <section
        id="simulador-aviso"
        role="status"
        aria-live="polite"
        className="flex items-start gap-4 rounded-lg border border-warn-100 bg-warn-50 p-5 text-warn-800"
      >
        <Info aria-hidden="true" className="mt-0.5 h-6 w-6 shrink-0" />
        <div>
          <h2 className="font-semibold">Funcionalidade lógica indisponível</h2>
          <p className="mt-1 leading-7">
            Esta tela está disponível apenas como interface visual. A lógica de
            simulação ainda não está disponível; por isso, os campos e ações
            estão desativados e nenhum resultado será calculado.
          </p>
        </div>
      </section>

      <aside className="flex items-start gap-4 rounded-lg bg-teal-50 p-5 text-teal-900">
        <Lightbulb aria-hidden="true" className="mt-0.5 h-6 w-6 shrink-0" />
        <div>
          <p className="font-semibold">Organização pessoal de estoque</p>
          <p className="mt-1 leading-7">
            O MedStorage não oferece orientação médica, recomenda doses ou
            orienta condutas de saúde.
          </p>
        </div>
      </aside>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="form-section-title"
          className="space-y-6 lg:col-span-7"
        >
          <div className="space-y-6 rounded-lg border border-teal-100 bg-white p-5 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-700 text-sm font-bold text-white">
                  1
                </span>
                <h2
                  id="form-section-title"
                  className="font-display text-xl font-bold text-ink"
                >
                  Dados da oferta da farmácia
                </h2>
              </div>
              <span className="text-xs font-medium text-slate-600">
                Prévia visual
              </span>
            </div>

            <fieldset
              disabled
              aria-describedby="simulador-aviso"
              className="min-w-0 space-y-6 border-0 p-0"
            >
              <div className="space-y-2">
                <label
                  htmlFor="select-medicine"
                  className="font-semibold text-ink"
                >
                  Remédio da sua receita diária:
                </label>
                <select
                  id="select-medicine"
                  defaultValue=""
                  className="min-h-14 w-full rounded-md border border-slate-300 bg-slate-100 px-4 text-slate-600"
                >
                  <option value="">Selecione um medicamento</option>
                </select>
              </div>

              <div className="flex flex-col justify-between gap-4 rounded-lg bg-mist p-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-teal-100 p-3 text-teal-800">
                    <Pill aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-semibold text-ink">
                      Consumo diário cadastrado:
                    </p>
                    <p className="text-sm text-slate-600">—</p>
                  </div>
                </div>
                <div className="rounded-lg bg-white px-4 py-3 sm:text-right">
                  <p className="text-xs text-slate-600">
                    Estoque atual na gaveta:
                  </p>
                  <p className="font-semibold text-brand-800">—</p>
                </div>
              </div>

              <div className="space-y-3">
                <label
                  htmlFor="input-quantity"
                  className="font-semibold text-ink"
                >
                  Quantidade que deseja comprar na promoção:
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled
                    aria-label="Diminuir uma caixa"
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500"
                  >
                    <Minus aria-hidden="true" />
                  </button>
                  <input
                    id="input-quantity"
                    type="number"
                    min={1}
                    placeholder="—"
                    className="min-h-14 min-w-0 flex-1 rounded-md border border-slate-300 bg-slate-100 px-4 text-center text-lg font-bold text-slate-600"
                  />
                  <button
                    type="button"
                    disabled
                    aria-label="Aumentar uma caixa"
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500"
                  >
                    <Plus aria-hidden="true" />
                  </button>
                </div>
                <div
                  aria-label="Atalhos rápidos de quantidade"
                  className="flex flex-wrap gap-2"
                >
                  {[2, 3, 4].map((boxes) => (
                    <button
                      key={boxes}
                      type="button"
                      disabled
                      className="min-h-11 rounded-full bg-slate-100 px-4 text-sm text-slate-600"
                    >
                      {boxes} caixas
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-2 font-semibold text-ink">
                  <span>Preço total na promoção:</span>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    placeholder="R$"
                    className="min-h-14 w-full rounded-md border border-slate-300 bg-slate-100 px-4"
                  />
                </label>
                <label className="space-y-2 font-semibold text-ink">
                  <span>Preço normal sem promoção:</span>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    placeholder="R$"
                    className="min-h-14 w-full rounded-md border border-slate-300 bg-slate-100 px-4"
                  />
                </label>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="input-exp-date"
                  className="font-semibold text-ink"
                >
                  Data de validade do lote da promoção:
                </label>
                <div className="relative">
                  <input
                    id="input-exp-date"
                    type="date"
                    className="min-h-14 w-full rounded-md border border-slate-300 bg-slate-100 px-4"
                  />
                  <CalendarDays
                    aria-hidden="true"
                    className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500"
                  />
                </div>
                <p className="text-sm text-slate-600">
                  Verifique a data na embalagem do lote.
                </p>
              </div>

              <label className="block space-y-2 font-semibold text-slate-600">
                <span>Nome da farmácia ou oferta (opcional):</span>
                <input
                  type="text"
                  placeholder="Nome da farmácia"
                  className="min-h-14 w-full rounded-md border border-slate-300 bg-slate-100 px-4"
                />
              </label>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled
                  className="inline-flex min-h-14 flex-1 items-center justify-center gap-2 rounded-full bg-slate-300 px-5 font-semibold text-slate-600"
                >
                  <Calculator aria-hidden="true" className="h-5 w-5" />
                  Recalcular simulação
                </button>
                <button
                  type="button"
                  disabled
                  className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-slate-100 px-5 font-semibold text-slate-600"
                >
                  <RotateCcw aria-hidden="true" className="h-4 w-4" />
                  Limpar campos
                </button>
              </div>
            </fieldset>
          </div>
        </section>

        <aside className="space-y-5 lg:col-span-5">
          <div className="flex items-start gap-4 rounded-lg border border-teal-100 bg-white p-5">
            <ShieldCheck
              aria-hidden="true"
              className="h-7 w-7 shrink-0 text-brand-700"
            />
            <div>
              <h2 className="font-semibold text-ink">
                Ferramenta de organização
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                O simulador não produz recomendações nem resultados nesta
                versão.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4 rounded-lg bg-teal-50 p-5">
            <Info
              aria-hidden="true"
              className="h-6 w-6 shrink-0 text-brand-700"
            />
            <p className="text-sm leading-6 text-teal-900">
              Os dados de consumo e estoque não são carregados enquanto a
              funcionalidade lógica estiver indisponível.
            </p>
          </div>
        </aside>
      </div>

      <footer className="flex items-start gap-3 rounded-lg bg-white p-4 text-sm text-slate-600">
        <ShieldCheck
          aria-hidden="true"
          className="h-5 w-5 shrink-0 text-brand-700"
        />
        <p>
          MedStorage é uma ferramenta de organização pessoal e não substitui a
          orientação de profissionais de saúde.
        </p>
      </footer>
    </div>
  );
}
