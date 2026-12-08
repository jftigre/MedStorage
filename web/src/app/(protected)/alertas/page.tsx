"use client";

import { useMemo } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { Loading } from "@/components/feedback/loading";
import { useMedicamentos } from "@/hooks/queries";
import { diasAte, lotesVencidosOuAVencer } from "@/utils/estoque";

function descricaoValidade(validade: string): string {
  const dias = diasAte(validade);

  if (dias < 0) {
    const diasVencido = Math.abs(dias);
    return `Vencido há ${diasVencido} ${diasVencido === 1 ? "dia" : "dias"}`;
  }

  if (dias === 0) {
    return "Vence hoje";
  }

  return `Vence em ${dias} ${dias === 1 ? "dia" : "dias"}`;
}

export default function AlertasPage() {
  const medicamentosQuery = useMedicamentos();
  const medicamentos = useMemo(
    () => medicamentosQuery.data ?? [],
    [medicamentosQuery.data]
  );
  const lotes = useMemo(
    () => medicamentos.flatMap((medicamento) => medicamento.lotes),
    [medicamentos]
  );
  const lotesProximos = useMemo(
    () => lotesVencidosOuAVencer(lotes),
    [lotes]
  );

  if (medicamentosQuery.isPending) {
    return <Loading message="Carregando alertas..." />;
  }

  if (medicamentosQuery.isError) {
    return (
      <ErrorState
        message={
          medicamentosQuery.error instanceof Error
            ? medicamentosQuery.error.message
            : "Não foi possível carregar os alertas."
        }
        action={
          <button
            type="button"
            onClick={() => void medicamentosQuery.refetch()}
            className="rounded-md border border-danger-700 px-4 py-2 text-sm font-semibold text-danger-800 transition hover:bg-danger-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-danger-100"
          >
            Tentar novamente
          </button>
        }
      />
    );
  }

  const medicamentosCriticos = medicamentos.filter(
    (medicamento) => medicamento.estaCritico
  );

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-3xl font-bold text-ink">
          Alertas e notificações
        </h1>
        <p className="mt-2 text-slate-600">
          Avisos de reposição e de lotes vencidos ou a vencer em até 30 dias.
        </p>
      </header>

      <section aria-labelledby="alertas-reposicao" className="space-y-4">
        <h2
          id="alertas-reposicao"
          className="font-display text-xl font-bold text-ink"
        >
          Reposição necessária
        </h2>
        {medicamentosCriticos.length === 0 ? (
          <EmptyState
            title="Nenhuma reposição necessária."
            description="Nenhum medicamento está abaixo do estoque mínimo."
            titleAs="h3"
          />
        ) : (
          <ul aria-live="polite" className="space-y-3">
            {medicamentosCriticos.map((medicamento) => (
              <li
                key={medicamento.id}
                className="rounded-lg border-l-4 border-amber-500 bg-white p-4 shadow-sm"
              >
                <p className="text-xs font-bold uppercase text-amber-800">
                  Reposição
                </p>
                <p className="mt-1 font-semibold text-ink">
                  {medicamento.nome}
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  Restam {medicamento.diasRestantes} dias de estoque (mínimo:{" "}
                  {medicamento.estoque_minimo_dias} dias).
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="alertas-validade" className="space-y-4">
        <h2
          id="alertas-validade"
          className="font-display text-xl font-bold text-ink"
        >
          Validade dos lotes
        </h2>
        {lotesProximos.length === 0 ? (
          <EmptyState
            title="Nenhum lote vencido ou próximo do vencimento."
            description="Não há lotes vencidos ou com validade nos próximos 30 dias."
            titleAs="h3"
          />
        ) : (
          <ul aria-live="polite" className="space-y-3">
            {lotesProximos.map((lote) => {
              const medicamento = medicamentos.find(
                (item) => item.id === lote.medicamento_id
              );

              return (
                <li
                  key={lote.id}
                  className="rounded-lg border-l-4 border-danger-700 bg-white p-4 shadow-sm"
                >
                  <p className="text-xs font-bold uppercase text-danger-800">
                    Validade
                  </p>
                  <p className="mt-1 font-semibold text-ink">
                    {medicamento?.nome ?? "Medicamento"}
                  </p>
                  <p className="mt-1 text-sm text-slate-700">
                    Validade:{" "}
                    {new Date(`${lote.validade}T00:00:00`).toLocaleDateString(
                      "pt-BR"
                    )}{" "}
                    · Quantidade: {lote.quantidade}
                  </p>
                  <p className="mt-1 text-sm font-medium text-danger-800">
                    {descricaoValidade(lote.validade)}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
