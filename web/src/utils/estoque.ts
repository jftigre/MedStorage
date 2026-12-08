import type { Lote } from "@/types";

export {
  calcularConsumoDiario,
  calcularEstoqueTotal,
  enriquecerMedicamentosComMetricas,
} from "./calculosEstoque";
export {
  enriquecerMedicamentosComMetricas as enriquecerMedicamentos,
} from "./calculosEstoque";

export const diasAte = (date: string, hoje = new Date()) => Math.ceil((new Date(`${date}T00:00:00`).getTime() - new Date(hoje.toDateString()).getTime()) / 86400000);
export function lotesVencidosOuAVencer(lotes: Lote[], hoje = new Date()): Lote[] {
  return lotes.filter((lote) => diasAte(lote.validade, hoje) <= 30);
}

export const riscoDesperdicio = (lote: Lote, consumoDiario: number, hoje = new Date()) => Math.max(0, lote.quantidade - consumoDiario * Math.max(0, diasAte(lote.validade, hoje)));
