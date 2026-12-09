import { createClient } from "@/lib/supabase/client";
import type { LoteInput } from "@/schemas/lote";
import type { Lote } from "@/types";
import type { Database } from "@/types/database";

type LoteRow = Database["public"]["Tables"]["lotes"]["Row"];

export interface CriarLoteDTO extends LoteInput {
  medicamento_id: string;
}

export function mapLoteRow(row: LoteRow): Lote {
  return {
    id: row.id,
    medicamento_id: row.medicamento_id,
    validade: row.validade,
    quantidade: Number(row.quantidade),
    preco_pago: Number(row.preco_pago),
    local_compra: row.local_compra ?? "",
    em_promocao: Boolean(row.em_promocao),
    ...(row.criado_em ? { criado_em: row.criado_em } : {}),
  };
}

export async function criarLote({
  medicamento_id,
  validade,
  quantidade,
  preco_pago,
  local_compra,
  em_promocao,
}: CriarLoteDTO): Promise<Lote> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("lotes")
    .insert({
      medicamento_id,
      validade,
      quantidade,
      preco_pago,
      local_compra: local_compra.trim(),
      em_promocao,
    })
    .select()
    .single();

  if (error || !data) {
    throw new Error("Não foi possível cadastrar o lote.");
  }

  return mapLoteRow(data);
}

export async function excluirLote(loteId: string): Promise<void> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("lotes")
    .delete()
    .eq("id", loteId)
    .select("id")
    .single();

  if (error?.code === "PGRST116") {
    throw new Error("Lote não encontrado.");
  }

  if (error || !data) {
    throw new Error("Não foi possível excluir o lote.");
  }
}

export const loteService = {
  criarLote,
  excluirLote,
};