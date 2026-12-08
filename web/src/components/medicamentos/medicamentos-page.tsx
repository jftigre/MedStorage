"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { medicamentoService } from "@/services/medicamentos";
import { enriquecerMedicamentos } from "@/utils/estoque";
import type { MedicamentoComMetricas } from "@/types";
import { useMedicamentosQuery } from "@/hooks/queries";
export function MedicamentosPage() {
  const query = useMedicamentosQuery();
  const [items, setItems] = useState<MedicamentoComMetricas[]>([]);
  const load = () =>
    setItems(enriquecerMedicamentos(query.data ?? [], medicamentoService.lotes()));

  useEffect(load, [query.data]);

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Medicamentos</h1>
          <p className="mt-2 text-slate-600">
            Controle seu estoque por medicamento e lote.
          </p>
        </div>
        <Link
          href="/medicamentos/novo"
          className="rounded-md bg-teal-700 px-4 py-3 font-semibold text-white"
        >
          Novo medicamento
        </Link>
      </div>
      {query.isLoading ? (
        <p className="mt-10 rounded-lg bg-white p-8 text-center">
          Carregando...
        </p>
      ) : items.length === 0 ? (
        <p className="mt-10 rounded-lg bg-white p-8 text-center">
          Nenhum medicamento cadastrado.
        </p>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {items.map((item) => (
            <article
              key={item.id}
              className="rounded-lg bg-white p-5 shadow-sm"
            >
              <div className="flex justify-between">
                <h2 className="text-xl font-bold">{item.nome}</h2>
                <span
                  className={
                    item.estaCritico
                      ? "rounded-full bg-amber-100 px-3 py-1 text-sm text-amber-800"
                      : "rounded-full bg-emerald-100 px-3 py-1 text-sm text-emerald-800"
                  }
                >
                  {item.estaCritico ? "Atenção" : "Estoque normal"}
                </span>
              </div>
              <p className="mt-2 text-slate-600">
                {item.dosagem} · {item.forma}
              </p>
              <dl className="mt-5 grid grid-cols-3 gap-3 text-sm">
                <div>
                  <dt className="text-slate-500">Estoque</dt>
                  <dd className="font-bold">{item.estoqueTotal}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Consumo/dia</dt>
                  <dd className="font-bold">{item.consumoDiario}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Dias</dt>
                  <dd className="font-bold">{item.diasRestantes}</dd>
                </div>
              </dl>
              <div className="mt-5 flex gap-3">
                <Link
                  href={`/medicamentos/${item.id}/editar`}
                  className="text-teal-800 underline"
                >
                  Editar
                </Link>
                <button
                  className="text-red-700 underline"
                  onClick={() => {
                    medicamentoService.excluir(item.id);
                    query.refetch();
                  }}
                >
                  Excluir
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
