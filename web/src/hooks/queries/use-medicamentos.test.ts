import { beforeEach, describe, expect, it, vi } from "vitest";
import type { MedicamentoComLotes } from "@/types";

const mocks = vi.hoisted(() => ({
  listarMedicamentos: vi.fn(),
  useQuery: vi.fn(),
}));

vi.mock("@tanstack/react-query", () => ({
  useQuery: mocks.useQuery,
}));

vi.mock("@/services/medicamentos", () => ({
  listarMedicamentos: mocks.listarMedicamentos,
}));

import { keys } from "@/lib/query-keys";
import {
  selecionarMedicamentosComMetricas,
  useMedicamentos,
} from "./use-medicamentos";

describe("useMedicamentos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("usa a query key centralizada, o serviço Supabase e o seletor de métricas", () => {
    useMedicamentos();

    expect(mocks.useQuery).toHaveBeenCalledWith({
      queryKey: keys.medicamentos,
      queryFn: mocks.listarMedicamentos,
      select: selecionarMedicamentosComMetricas,
    });
  });

  it("enriquece medicamentos com métricas e preserva os lotes para a interface", () => {
    const medicamento: MedicamentoComLotes = {
      id: "medicamento-1",
      usuario_id: "usuario-1",
      nome: "Medicamento",
      dosagem: "10 mg",
      forma: "comprimido",
      comprimidos_por_dose: 2,
      doses_por_dia: 1,
      estoque_minimo_dias: 3,
      criado_em: "2026-01-01T00:00:00.000Z",
      lotes: [
        {
          id: "lote-1",
          medicamento_id: "medicamento-1",
          validade: "2026-12-31",
          quantidade: 8,
          preco_pago: 0,
          local_compra: "",
          em_promocao: false,
        },
      ],
    };

    const resultado = selecionarMedicamentosComMetricas(
      [medicamento],
      new Date(2026, 0, 1, 12)
    );

    expect(resultado[0]).toMatchObject({
      consumoDiario: 2,
      estoqueTotal: 8,
      diasRestantes: 4,
      estaCritico: false,
      lotes: medicamento.lotes,
    });
  });
});
