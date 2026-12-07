"use client";

import { AlertTriangle, CalendarClock, Pill } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { Loading } from "@/components/feedback/loading";
import { CardIndicador } from "@/components/dashboard/card-indicador";
import { useAuth } from "@/contexts/auth-context";
import { useMedicamentos } from "@/hooks/queries";
import { usePerfil } from "@/hooks/queries/use-perfil";
import { medicamentoService } from "@/services/medicamentos";
import type { Lote } from "@/types";
import {
  diasAte,
  enriquecerMedicamentos,
  lotesVencidosOuAVencer,
} from "@/utils/estoque";

function descricaoValidade(validade: string): string {
  const dias = diasAte(validade);

  if (dias < 0) {
    const diasVencido = Math.abs(dias);
    return `Vencido há ${diasVencido} ${
      diasVencido === 1 ? "dia" : "dias"
    }`;
  }

  if (dias === 0) {
    return "Vence hoje";
  }

  return `Vence em ${dias} dias`;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const medicamentosQuery = useMedicamentos();
  const perfilQuery = usePerfil(Boolean(user));
  const [lotes, setLotes] = useState<Lote[]>(() => medicamentoService.lotes());

  useEffect(() => {
    if (medicamentosQuery.data !== undefined) {
      setLotes(medicamentoService.lotes());
    }
  }, [medicamentosQuery.data]);

  const medicamentos = useMemo(
    () => enriquecerMedicamentos(medicamentosQuery.data ?? [], lotes),
    [medicamentosQuery.data, lotes]
  );
  const medicamentosCriticos = useMemo(
    () =>
      medicamentos.filter(
        (medicamento) =>
          medicamento.diasRestantes <= medicamento.estoque_minimo_dias
      ),
    [medicamentos]
  );
  const lotesProximos = useMemo(
    () => lotesVencidosOuAVencer(lotes),
    [lotes]
  );

  const nomeCompleto =
    perfilQuery.data?.nome.trim() ||
    user?.user_metadata.nome?.trim() ||
    user?.nome ||
    "Usuário";
  const primeiroNome = nomeCompleto.split(/\s+/)[0];
  const fotoPerfil = perfilQuery.data?.foto_base64;

  return (
    <div className="space-y-8">
      <section
        aria-labelledby="saudacao-usuario"
        className="flex items-center justify-between gap-4 rounded-lg border border-teal-100 bg-white p-5 shadow-sm sm:p-8"
      >
        <div>
          <p className="mb-2 text-sm font-semibold text-brand-700">
            Seu resumo de estoque
          </p>
          <h1
            id="saudacao-usuario"
            className="font-display text-2xl font-bold text-ink sm:text-3xl"
          >
            Olá, {primeiroNome}!
          </h1>
          <p className="mt-2 text-sm text-slate-700 sm:text-base">
            Acompanhe seus medicamentos e mantenha seu estoque organizado.
          </p>
        </div>
        <Link
          href="/perfil"
          aria-label={`Ver perfil de ${nomeCompleto}`}
          className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-teal-100 text-xl font-bold text-teal-800 ring-4 ring-teal-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          {fotoPerfil ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={fotoPerfil}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <span aria-hidden="true">
              {primeiroNome.charAt(0).toLocaleUpperCase("pt-BR")}
            </span>
          )}
        </Link>
      </section>

      {perfilQuery.isError ? (
        <ErrorState
          message={
            perfilQuery.error instanceof Error
              ? perfilQuery.error.message
              : "Não foi possível carregar os dados do perfil."
          }
          action={
            <button
              type="button"
              onClick={() => void perfilQuery.refetch()}
              className="rounded-md border border-danger-700 px-4 py-2 text-sm font-semibold text-danger-800 transition hover:bg-danger-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-danger-100"
            >
              Tentar novamente
            </button>
          }
        />
      ) : null}

      {medicamentosQuery.isPending ? (
        <Loading message="Carregando indicadores do estoque..." />
      ) : medicamentosQuery.isError ? (
        <ErrorState
          message={
            medicamentosQuery.error instanceof Error
              ? medicamentosQuery.error.message
              : "Não foi possível carregar os medicamentos."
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
      ) : (
        <>
          <section aria-label="Indicadores do estoque">
            <div className="grid gap-4 sm:grid-cols-3">
              <CardIndicador
                titulo="Total de medicamentos"
                valor={medicamentos.length}
                icone={Pill}
              />
              <CardIndicador
                titulo="Estoque crítico"
                valor={medicamentosCriticos.length}
                icone={AlertTriangle}
              />
              <CardIndicador
                titulo="Lotes vencidos ou a vencer"
                valor={lotesProximos.length}
                icone={CalendarClock}
              />
            </div>
          </section>

          <section aria-labelledby="acoes-rapidas">
            <h2
              id="acoes-rapidas"
              className="mb-4 font-display text-xl font-bold text-ink"
            >
              Ações rápidas
            </h2>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/medicamentos/novo"
                className="inline-flex min-h-11 items-center justify-center rounded-md bg-teal-700 px-5 py-3 font-semibold text-white transition hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-200"
              >
                Novo medicamento
              </Link>
              <Link
                href="/medicamentos"
                className="inline-flex min-h-11 items-center justify-center rounded-md border border-teal-700 px-5 py-3 font-semibold text-teal-800 transition hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-100"
              >
                Ver meu estoque
              </Link>
              <Link
                href="/alertas"
                className="inline-flex min-h-11 items-center justify-center rounded-md border border-teal-700 px-5 py-3 font-semibold text-teal-800 transition hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-100"
              >
                Ver alertas
              </Link>
            </div>
          </section>

          <section aria-labelledby="central-alertas" className="space-y-5">
            <h2
              id="central-alertas"
              className="font-display text-xl font-bold text-ink"
            >
              Central de alertas
            </h2>
            <div className="grid gap-5 lg:grid-cols-2">
              <section
                aria-labelledby="titulo-reposicao"
                className="space-y-4 rounded-lg border border-teal-100 bg-white p-5 shadow-sm"
              >
                <h3
                  id="titulo-reposicao"
                  className="font-semibold text-ink"
                >
                  Reposição necessária
                </h3>
                {medicamentosCriticos.length === 0 ? (
                  <EmptyState
                    title="Nenhuma reposição necessária."
                    description="Nenhum medicamento está abaixo do estoque mínimo."
                    titleAs="h4"
                  />
                ) : (
                  <ul aria-live="polite" className="space-y-3">
                    {medicamentosCriticos.map((medicamento) => (
                      <li
                        key={medicamento.id}
                        className="rounded-md border border-warn-100 bg-warn-50 p-3"
                      >
                        <p className="font-semibold text-ink">
                          {medicamento.nome}
                        </p>
                        <p className="mt-1 text-sm text-slate-700">
                          Restam {medicamento.diasRestantes} dias de estoque
                          (mínimo: {medicamento.estoque_minimo_dias} dias).
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section
                aria-labelledby="titulo-vencimentos"
                className="space-y-4 rounded-lg border border-teal-100 bg-white p-5 shadow-sm"
              >
                <h3
                  id="titulo-vencimentos"
                  className="font-semibold text-ink"
                >
                  Lotes próximos do vencimento
                </h3>
                {lotesProximos.length === 0 ? (
                  <EmptyState
                    title="Nenhum lote vencido ou próximo do vencimento."
                    description="Não há lotes com validade nos próximos 30 dias."
                    titleAs="h4"
                  />
                ) : (
                  <ul aria-live="polite" className="space-y-3">
                    {lotesProximos.map((lote) => {
                      const medicamento = medicamentos.find(
                        (item) => item.id === lote.medicamento_id
                      );
                      const validade = new Date(
                        `${lote.validade}T00:00:00`
                      ).toLocaleDateString("pt-BR");

                      return (
                        <li
                          key={lote.id}
                          className="rounded-md border border-danger-100 bg-danger-50 p-3"
                        >
                          <p className="font-semibold text-ink">
                            {medicamento?.nome ?? "Medicamento"}
                          </p>
                          <p className="mt-1 text-sm text-slate-700">
                            Validade: {validade} · Quantidade: {lote.quantidade}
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
          </section>
        </>
      )}
    </div>
  );
}
