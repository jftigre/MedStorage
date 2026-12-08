import { localStorageAdapter } from "@/services/persistence/local-storage";
import { createClient } from "@/lib/supabase/client";
import { mapLoteRow } from "@/services/lotes";
import type { Lote, Medicamento, MedicamentoComLotes } from "@/types";
import type { Database } from "@/types/database";

type MedicamentoRow = Database["public"]["Tables"]["medicamentos"]["Row"];
type LoteRow = Database["public"]["Tables"]["lotes"]["Row"];

function mapMedicamentoRow(
  row: MedicamentoRow & { lotes: LoteRow[] }
): MedicamentoComLotes {
  return {
    id: row.id,
    usuario_id: row.usuario_id,
    nome: row.nome,
    dosagem: row.dosagem,
    forma: row.forma,
    finalidade: row.finalidade ?? undefined,
    comprimidos_por_dose: Number(row.comprimidos_por_dose),
    doses_por_dia: row.doses_por_dia,
    estoque_minimo_dias: row.estoque_minimo_dias,
    criado_em: row.criado_em,
    lotes: row.lotes.map(mapLoteRow),
  };
}

export async function listarMedicamentos(): Promise<MedicamentoComLotes[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("medicamentos")
    .select("*, lotes(*)")
    .order("nome");

  if (error) {
    throw new Error("Não foi possível listar os medicamentos.");
  }

  return data.map(mapMedicamentoRow);
}

const id = () => typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
export const medicamentoService = {
  listar: () => localStorageAdapter.getMedicamentos(),
  lotes: () => localStorageAdapter.getLotes(),
  criar: (data: Omit<Medicamento, "id" | "usuario_id" | "criado_em">) => { const item = { ...data, id: id(), usuario_id: localStorageAdapter.getSession()?.id ?? "user-local", criado_em: new Date().toISOString() }; localStorageAdapter.saveMedicamentos([...localStorageAdapter.getMedicamentos(), item]); return item; },
  atualizar: (medicineId: string, data: Partial<Medicamento>) => { const items = localStorageAdapter.getMedicamentos(); const found = items.find((item) => item.id === medicineId); if (!found) throw new Error("Medicamento não encontrado."); const updated = { ...found, ...data, id: medicineId }; localStorageAdapter.saveMedicamentos(items.map((item) => item.id === medicineId ? updated : item)); return updated; },
  excluir: (medicineId: string) => { localStorageAdapter.saveMedicamentos(localStorageAdapter.getMedicamentos().filter((item) => item.id !== medicineId)); localStorageAdapter.saveLotes(localStorageAdapter.getLotes().filter((item) => item.medicamento_id !== medicineId)); },
  adicionarLote: (data: Omit<Lote, "id" | "criado_em">) => { const item = { ...data, id: id(), criado_em: new Date().toISOString() }; localStorageAdapter.saveLotes([...localStorageAdapter.getLotes(), item]); return item; },
  removerLote: (loteId: string) => localStorageAdapter.saveLotes(localStorageAdapter.getLotes().filter((item) => item.id !== loteId)),
};
