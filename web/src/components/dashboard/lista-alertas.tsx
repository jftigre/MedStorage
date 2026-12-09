import type { Lote } from "@/types";

export interface AlertaValidade {
  lote: Lote;
  medicamentoNome: string;
  diasAteVencimento: number;
}

export interface ListaAlertasProps {
  alertas: readonly AlertaValidade[];
}

function descricaoValidade(diasAteVencimento: number): string {
  if (diasAteVencimento < 0) {
    const diasVencido = Math.abs(diasAteVencimento);
    return `Vencido há ${diasVencido} ${diasVencido === 1 ? "dia" : "dias"}`;
  }

  if (diasAteVencimento === 0) {
    return "Vence hoje";
  }

  return `Vence em ${diasAteVencimento} ${
    diasAteVencimento === 1 ? "dia" : "dias"
  }`;
}

export function ListaAlertas({ alertas }: ListaAlertasProps) {
  return (
    <ul aria-live="polite" className="space-y-3">
      {alertas.map(({ lote, medicamentoNome, diasAteVencimento }) => {
        const vencido = diasAteVencimento < 0;

        return (
          <li
            key={lote.id}
            className={`rounded-lg border-l-4 bg-white p-4 shadow-sm ${
              vencido ? "border-danger-700" : "border-amber-500"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-ink">{medicamentoNome}</p>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                  vencido
                    ? "bg-danger-100 text-danger-800"
                    : "bg-warn-100 text-warn-800"
                }`}
              >
                {vencido ? "Vencido" : "A vencer"}
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-700">
              Validade:{" "}
              {new Date(`${lote.validade}T00:00:00`).toLocaleDateString(
                "pt-BR"
              )}{" "}
              · Quantidade: {lote.quantidade}
            </p>
            <p
              className={`mt-1 text-sm font-medium ${
                vencido ? "text-danger-800" : "text-warn-800"
              }`}
            >
              {descricaoValidade(diasAteVencimento)}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
