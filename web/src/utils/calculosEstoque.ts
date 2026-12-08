import type { Lote, Medicamento, MedicamentoComMetricas } from "@/types";

export function calcularConsumoDiario(
  medicamento: Pick<
    Medicamento,
    "comprimidos_por_dose" | "doses_por_dia"
  >
): number {
  return medicamento.comprimidos_por_dose * medicamento.doses_por_dia;
}

export function calcularEstoqueTotal(lotes: readonly Lote[]): number {
  return lotes.reduce((total, lote) => total + lote.quantidade, 0);
}

function formatarData(data: Date): string {
  return data.toISOString().slice(0, 10);
}

export function lotesVencidosOuAVencer(
  lotes: readonly Lote[],
  hoje: Date = new Date(),
  limiteDias = 30
): Lote[] {
  const dataLimite = new Date(hoje);
  dataLimite.setDate(dataLimite.getDate() + limiteDias);

  return lotes.filter((lote) => {
    const validade = new Date(`${lote.validade}T00:00:00`);
    return Number.isFinite(validade.getTime()) && validade <= dataLimite;
  });
}

export function enriquecerMedicamentosComMetricas<T extends Medicamento>(
  medicamentos: readonly T[],
  todosLotes: readonly Lote[],
  hoje: Date = new Date()
): Array<T & Omit<MedicamentoComMetricas, keyof Medicamento>> {
  return medicamentos.map((medicamento) => {
    const lotesDoMedicamento = todosLotes.filter(
      (lote) => lote.medicamento_id === medicamento.id
    );
    const consumoDiario = calcularConsumoDiario(medicamento);
    const estoqueTotal = calcularEstoqueTotal(lotesDoMedicamento);
    const diasRestantes =
      consumoDiario > 0 ? Math.floor(estoqueTotal / consumoDiario) : 0;
    const dataTermino = new Date(hoje);

    dataTermino.setDate(dataTermino.getDate() + diasRestantes);

    return {
      ...medicamento,
      consumoDiario,
      estoqueTotal,
      diasRestantes,
      dataTermino: formatarData(dataTermino),
      estaCritico: diasRestantes <= medicamento.estoque_minimo_dias,
    };
  });
}
