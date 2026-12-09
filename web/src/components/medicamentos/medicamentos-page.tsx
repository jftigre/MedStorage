"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { Loading } from "@/components/feedback/loading";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMedicamentos } from "@/hooks/queries/use-medicamentos";
import type { MedicamentoCardData } from "./medicamento-card";
import { MedicamentoCard } from "./medicamento-card";

export function filtrarMedicamentosPorNome<T extends Pick<
  MedicamentoCardData,
  "nome"
>>(medicamentos: readonly T[], busca: string): T[] {
  const termo = busca.trim().toLocaleLowerCase("pt-BR");

  if (!termo) {
    return [...medicamentos];
  }

  return medicamentos.filter((medicamento) =>
    medicamento.nome.toLocaleLowerCase("pt-BR").includes(termo)
  );
}

export function MedicamentosPage() {
  const query = useMedicamentos();
  const [busca, setBusca] = useState("");
  const [mensagemExclusao, setMensagemExclusao] = useState<string | null>(null);
  const medicamentos = useMemo(
    () => filtrarMedicamentosPorNome(query.data ?? [], busca),
    [query.data, busca]
  );
  const existeBusca = busca.trim().length > 0;

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">
            Medicamentos
          </h1>
          <p className="mt-2 text-slate-600">
            Controle seu estoque por medicamento e lote.
          </p>
        </div>
        <Link
          href="/medicamentos/novo"
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-brand-700 px-4 py-3 font-semibold text-white transition hover:bg-brand-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          Novo medicamento
        </Link>
      </header>

      {mensagemExclusao ? (
        <p
          role="status"
          aria-live="polite"
          className="rounded-md border border-ok-100 bg-ok-50 px-4 py-3 text-sm font-medium text-ok-800"
        >
          {mensagemExclusao}
        </p>
      ) : null}

      <div className="max-w-xl space-y-2">
        <Label htmlFor="buscar-medicamentos">Buscar por nome</Label>
        <Input
          id="buscar-medicamentos"
          type="search"
          value={busca}
          onChange={(event) => setBusca(event.target.value)}
          placeholder="Digite o nome do medicamento"
        />
      </div>

      {query.isPending ? (
        <Loading message="Carregando medicamentos..." />
      ) : query.isError ? (
        <ErrorState
          message={
            query.error instanceof Error
              ? query.error.message
              : "Não foi possível carregar os medicamentos."
          }
          action={
            <button
              type="button"
              onClick={() => void query.refetch()}
              className="rounded-md border border-danger-700 px-4 py-2 font-semibold text-danger-800 transition hover:bg-danger-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-danger-100"
            >
              Tentar novamente
            </button>
          }
        />
      ) : medicamentos.length === 0 ? (
        <EmptyState
          title={
            existeBusca
              ? "Nenhum medicamento encontrado."
              : "Nenhum medicamento cadastrado."
          }
          description={
            existeBusca
              ? "Tente buscar por outro nome."
              : "Cadastre um medicamento para começar a organizar seu estoque."
          }
          action={
            existeBusca ? (
              <button
                type="button"
                onClick={() => setBusca("")}
                className="rounded-md border border-brand-700 px-4 py-2 font-semibold text-brand-800 transition hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
              >
                Limpar busca
              </button>
            ) : undefined
          }
        />
      ) : (
        <section
          aria-label="Lista de medicamentos"
          className="grid gap-5 md:grid-cols-2"
        >
          {medicamentos.map((medicamento) => (
            <MedicamentoCard
              key={medicamento.id}
              medicamento={medicamento}
              onExcluido={(nome) =>
                setMensagemExclusao(`${nome} foi excluído com sucesso.`)
              }
            />
          ))}
        </section>
      )}
    </div>
  );
}
