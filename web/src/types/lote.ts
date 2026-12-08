import type { Database } from "./database";

export type LoteRow = Database["public"]["Tables"]["lotes"]["Row"];
export type LoteInsert = Database["public"]["Tables"]["lotes"]["Insert"];
export type LoteUpdate = Database["public"]["Tables"]["lotes"]["Update"];

export interface Lote {
  id: string;
  medicamento_id: string;
  validade: string;
  quantidade: number;
  preco_pago: number;
  local_compra: string;
  em_promocao: boolean;
  criado_em?: string;
}