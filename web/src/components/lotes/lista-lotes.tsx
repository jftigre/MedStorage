import { EmptyState } from "@/components/feedback/empty-state";
import type { Lote } from "@/types";
import { LoteItem } from "./lote-item";

export interface ListaLotesProps {
  lotes: readonly Lote[];
}

export function ListaLotes({ lotes }: ListaLotesProps) {
  if (lotes.length === 0) {
    return (
      <EmptyState
        title="Nenhum lote cadastrado"
        description="Adicione um lote acima para acompanhar a validade e o estoque."
        titleAs="h3"
      />
    );
  }

  return (
    <ul aria-live="polite" className="space-y-3">
      {lotes.map((lote) => (
        <LoteItem key={lote.id} lote={lote} />
      ))}
    </ul>
  );
}
