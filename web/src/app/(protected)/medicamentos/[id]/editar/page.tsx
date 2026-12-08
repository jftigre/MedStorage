"use client";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MedicamentoForm } from "@/components/medicamentos/medicamento-form";
import { LoteForm } from "@/components/lotes/lote-form";
import { medicamentoService } from "@/services/medicamentos";
import type { Medicamento } from "@/types";

export default function Page() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [item, setItem] = useState<Medicamento | undefined>();

  useEffect(() => {
    setItem(
      medicamentoService
        .listar()
        .find((medicine) => medicine.id === params.id)
    );
  }, [params.id]);

  if (!item) {
    return <p>Medicamento não encontrado.</p>;
  }

  return (
    <div className="space-y-8">
      <MedicamentoForm
        existing={item}
        onSuccess={() => router.push("/medicamentos")}
      />
      <section className="max-w-2xl space-y-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">
            Adicionar lote
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Registre a validade e os dados de compra deste lote.
          </p>
        </div>
        <LoteForm medicamentoId={item.id} />
      </section>
    </div>
  );
}
