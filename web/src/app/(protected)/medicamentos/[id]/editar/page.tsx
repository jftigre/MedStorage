"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { Loading } from "@/components/feedback/loading";
import { MedicamentoForm } from "@/components/medicamentos/medicamento-form";
import { ListaLotes } from "@/components/lotes/lista-lotes";
import { LoteForm } from "@/components/lotes/lote-form";
import { useMedicamento } from "@/hooks/queries/use-medicamentos";

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: item, isError, isPending, error } = useMedicamento(id);

  if (isPending) {
    return <Loading message="Carregando medicamento..." />;
  }

  if (isError) {
    if (
      error instanceof Error &&
      error.message === "Medicamento não encontrado."
    ) {
      return (
        <EmptyState
          title="Medicamento não encontrado"
          description="Ele pode não existir ou não estar disponível para esta conta."
          action={<Link href="/medicamentos">Voltar para medicamentos</Link>}
        />
      );
    }

    return (
      <ErrorState
        message={
          error instanceof Error
            ? error.message
            : "Não foi possível carregar o medicamento."
        }
      />
    );
  }

  if (!item) {
    return (
      <EmptyState
        title="Medicamento não encontrado"
        description="Ele pode não existir ou não estar disponível para esta conta."
        action={<Link href="/medicamentos">Voltar para medicamentos</Link>}
      />
    );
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
      <section className="max-w-2xl space-y-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">
            Lotes cadastrados
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Acompanhe os lotes vinculados a este medicamento.
          </p>
        </div>
        <ListaLotes lotes={item.lotes} />
      </section>
    </div>
  );
}
