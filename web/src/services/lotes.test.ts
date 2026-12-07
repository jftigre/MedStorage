import { beforeEach, describe, expect, it, vi } from "vitest";

const mockSingle = vi.fn();
const mockSelect = vi.fn();
const mockInsert = vi.fn();
const mockFrom = vi.fn();

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    from: mockFrom,
  }),
}));

import { criarLote } from "./lotes";

describe("lotes service - criarLote (UC21)", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockSelect.mockReturnValue({
      single: mockSingle,
    });

    mockInsert.mockReturnValue({
      select: mockSelect,
    });

    mockFrom.mockReturnValue({
      insert: mockInsert,
    });
  });

  it("insere o lote vinculado ao medicamento_id e normaliza o retorno", async () => {
    mockSingle.mockResolvedValue({
      data: {
        id: "lote-1",
        medicamento_id: "med-1",
        validade: "2027-08-15",
        quantidade: 30,
        preco_pago: 24.9,
        local_compra: "Farmácia Central",
        em_promocao: true,
        criado_em: "2026-12-06T22:00:00Z",
      },
      error: null,
    });

    const lote = await criarLote({
      medicamento_id: "med-1",
      validade: "2027-08-15",
      quantidade: 30,
      preco_pago: 24.9,
      local_compra: "  Farmácia Central  ",
      em_promocao: true,
    });

    expect(mockFrom).toHaveBeenCalledWith("lotes");
    expect(mockInsert).toHaveBeenCalledWith({
      medicamento_id: "med-1",
      validade: "2027-08-15",
      quantidade: 30,
      preco_pago: 24.9,
      local_compra: "Farmácia Central",
      em_promocao: true,
    });
    expect(lote).toEqual({
      id: "lote-1",
      medicamento_id: "med-1",
      validade: "2027-08-15",
      quantidade: 30,
      preco_pago: 24.9,
      local_compra: "Farmácia Central",
      em_promocao: true,
      criado_em: "2026-12-06T22:00:00Z",
    });
  });

  it("lança erro amigável em português quando o Supabase falha", async () => {
    mockSingle.mockResolvedValue({
      data: null,
      error: { message: "new row violates row-level security policy" },
    });

    await expect(
      criarLote({
        medicamento_id: "med-1",
        validade: "2027-08-15",
        quantidade: 10,
        preco_pago: 0,
        local_compra: "Posto de Saúde",
        em_promocao: false,
      })
    ).rejects.toThrow("Não foi possível cadastrar o lote.");
  });
});