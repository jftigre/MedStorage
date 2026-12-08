import type { Database } from "./database";
import type { Lote } from "./lote";

export type MedicamentoRow = Database["public"]["Tables"]["medicamentos"]["Row"];
export type MedicamentoInsert = Database["public"]["Tables"]["medicamentos"]["Insert"];
export type MedicamentoUpdate = Database["public"]["Tables"]["medicamentos"]["Update"];

export interface Medicamento {
  id: string;
  usuario_id: string;
  nome: string;
  dosagem: string;
  forma: string;
  finalidade?: string;
  comprimidos_por_dose: number;
  doses_por_dia: number;
  estoque_minimo_dias: number;
  criado_em: string;
}

export interface MedicamentoComLotes extends Medicamento {
  lotes: Lote[];
}

export interface MedicamentoComMetricas extends Medicamento {
  consumoDiario: number;
  estoqueTotal: number;
  diasRestantes: number;
  dataTermino: string;
  estaCritico: boolean;
}