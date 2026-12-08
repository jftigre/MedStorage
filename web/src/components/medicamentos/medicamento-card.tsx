import Link from "next/link";
import type { MedicamentoComLotes, MedicamentoComMetricas } from "@/types";
import { diasAte, lotesVencidosOuAVencer } from "@/utils/estoque";
import { StatusBadge, type MedicamentoStatus } from "./status-badge";

export type MedicamentoCardData = MedicamentoComMetricas &
  Pick<MedicamentoComLotes, "lotes">;

export interface MedicamentoCardProps {
  medicamento: MedicamentoCardData;
  onExcluir?: (medicamentoId: string) => void;
}

function determinarStatus(
  medicamento: MedicamentoCardData
): MedicamentoStatus {
  if (medicamento.estoqueTotal <= 0 || medicamento.diasRestantes <= 0) {
    return "sem-estoque";
  }

  const lotesComAlerta = lotesVencidosOuAVencer(medicamento.lotes);

  if (lotesComAlerta.some((lote) => diasAte(lote.validade) < 0)) {
    return "lote-vencido";
  }

  if (
    medicamento.estaCritico ||
    medicamento.diasRestantes <= 30 ||
    lotesComAlerta.length > 0
  ) {
    return "atencao";
  }

  return "estoque-normal";
}

export function MedicamentoCard({
  medicamento,
  onExcluir,
}: MedicamentoCardProps) {
  const status = determinarStatus(medicamento);
  const nomeId = `medicamento-${medicamento.id}-nome`;

  return (
    <article
      aria-labelledby={nomeId}
      className="flex flex-col justify-between gap-5 rounded-lg border-l-4 border-brand-700 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
    >
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-700">
            {medicamento.forma || "Medicamento"}
          </p>
          <h2 id={nomeId} className="mt-1 text-lg font-bold text-ink">
            {medicamento.nome}
          </h2>
        </div>
        <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-800">
          {medicamento.dosagem}
        </span>
      </header>

      <StatusBadge status={status} />

      <dl className="space-y-1 text-sm text-slate-700">
        <div className="flex justify-between gap-3">
          <dt>Estoque disponível</dt>
          <dd className="font-semibold">{medicamento.estoqueTotal} unidades</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Consumo diário</dt>
          <dd className="font-semibold">{medicamento.consumoDiario} unidades</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Dias restantes</dt>
          <dd className="font-semibold">{medicamento.diasRestantes}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Previsão de término</dt>
          <dd>
            <time dateTime={medicamento.dataTermino}>
              {medicamento.dataTermino}
            </time>
          </dd>
        </div>
      </dl>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Link
          href={`/medicamentos/${medicamento.id}/editar`}
          className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-brand-700 px-4 py-2 font-semibold text-brand-800 transition hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          Editar
        </Link>
        {onExcluir ? (
          <button
            type="button"
            onClick={() => onExcluir(medicamento.id)}
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-danger-700 px-4 py-2 font-semibold text-danger-800 transition hover:bg-danger-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-danger-100"
          >
            Excluir
          </button>
        ) : null}
      </div>
    </article>
  );
}
