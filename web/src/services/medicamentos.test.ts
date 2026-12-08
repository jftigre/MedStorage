import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  order: vi.fn(),
  select: vi.fn(),
}));

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    from: mocks.from,
  }),
}));

import { listarMedicamentos } from "./medicamentos";

describe("listarMedicamentos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.from.mockReturnValue({ select: mocks.select });
    mocks.select.mockReturnValue({ order: mocks.order });
  });

  it("consulta medicamentos com lotes em ordem alfabética e mapeia o resultado", async () => {
    mocks.order.mockResolvedValue({
      data: [
        {
          id: "medicamento-1",
          usuario_id: "usuario-1",
          nome: "Aspirina",
          dosagem: "100 mg",
          forma: "comprimido",
          finalidade: null,
          comprimidos_por_dose: 1,
          doses_por_dia: 2,
          estoque_minimo_dias: 5,
          criado_em: "2026-01-01T00:00:00.000Z",
          lotes: [
            {
              id: "lote-1",
              medicamento_id: "medicamento-1",
              validade: "2027-01-01",
              quantidade: 10,
              preco_pago: 12.5,
              local_compra: null,
              em_promocao: false,
              criado_em: "2026-01-01T00:00:00.000Z",
            },
          ],
        },
      ],
      error: null,
    });

    await expect(listarMedicamentos()).resolves.toEqual([
      {
        id: "medicamento-1",
        usuario_id: "usuario-1",
        nome: "Aspirina",
        dosagem: "100 mg",
        forma: "comprimido",
        finalidade: undefined,
        comprimidos_por_dose: 1,
        doses_por_dia: 2,
        estoque_minimo_dias: 5,
        criado_em: "2026-01-01T00:00:00.000Z",
        lotes: [
          {
            id: "lote-1",
            medicamento_id: "medicamento-1",
            validade: "2027-01-01",
            quantidade: 10,
            preco_pago: 12.5,
            local_compra: "",
            em_promocao: false,
            criado_em: "2026-01-01T00:00:00.000Z",
          },
        ],
      },
    ]);

    expect(mocks.from).toHaveBeenCalledWith("medicamentos");
    expect(mocks.select).toHaveBeenCalledWith("*, lotes(*)");
    expect(mocks.order).toHaveBeenCalledWith("nome");
  });

  it("lança erro explícito quando o Supabase falha", async () => {
    mocks.order.mockResolvedValue({
      data: null,
      error: { message: "Erro de conexão." },
    });

    await expect(listarMedicamentos()).rejects.toThrow(
      "Não foi possível listar os medicamentos."
    );
  });
});
