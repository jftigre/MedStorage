import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  getUser: vi.fn(),
  insert: vi.fn(),
  order: vi.fn(),
  single: vi.fn(),
  select: vi.fn(),
}));

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      getUser: mocks.getUser,
    },
    from: mocks.from,
  }),
}));

import { criarMedicamento, listarMedicamentos } from "./medicamentos";

describe("listarMedicamentos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.from.mockReturnValue({
      insert: mocks.insert,
      select: mocks.select,
    });
    mocks.insert.mockReturnValue({ select: mocks.select });
    mocks.select.mockImplementation(() => ({
      order: mocks.order,
      single: mocks.single,
    }));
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

describe("criarMedicamento", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.from.mockReturnValue({
      insert: mocks.insert,
      select: mocks.select,
    });
    mocks.insert.mockReturnValue({ select: mocks.select });
    mocks.select.mockReturnValue({ single: mocks.single });
  });

  it("insere os dados vinculados ao usuário autenticado e mapeia o retorno", async () => {
    mocks.getUser.mockResolvedValue({
      data: { user: { id: "usuario-1" } },
      error: null,
    });
    mocks.single.mockResolvedValue({
      data: {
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
      },
      error: null,
    });

    await expect(
      criarMedicamento({
        nome: "Aspirina",
        dosagem: "100 mg",
        forma: "comprimido",
        finalidade: "",
        comprimidos_por_dose: 1,
        doses_por_dia: 2,
        estoque_minimo_dias: 5,
      })
    ).resolves.toEqual({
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
    });

    expect(mocks.getUser).toHaveBeenCalledOnce();
    expect(mocks.from).toHaveBeenCalledWith("medicamentos");
    expect(mocks.insert).toHaveBeenCalledWith({
      nome: "Aspirina",
      dosagem: "100 mg",
      forma: "comprimido",
      finalidade: null,
      comprimidos_por_dose: 1,
      doses_por_dia: 2,
      estoque_minimo_dias: 5,
      usuario_id: "usuario-1",
    });
    expect(mocks.select).toHaveBeenCalledWith();
  });

  it("falha antes de inserir quando não há usuário autenticado", async () => {
    mocks.getUser.mockResolvedValue({
      data: { user: null },
      error: null,
    });

    await expect(
      criarMedicamento({
        nome: "Aspirina",
        dosagem: "100 mg",
        forma: "comprimido",
        comprimidos_por_dose: 1,
        doses_por_dia: 2,
        estoque_minimo_dias: 5,
      })
    ).rejects.toThrow("Usuário não autenticado.");

    expect(mocks.insert).not.toHaveBeenCalled();
  });

  it("lança erro explícito quando o Supabase falha ao inserir", async () => {
    mocks.getUser.mockResolvedValue({
      data: { user: { id: "usuario-1" } },
      error: null,
    });
    mocks.single.mockResolvedValue({
      data: null,
      error: { message: "Erro de inserção." },
    });

    await expect(
      criarMedicamento({
        nome: "Aspirina",
        dosagem: "100 mg",
        forma: "comprimido",
        comprimidos_por_dose: 1,
        doses_por_dia: 2,
        estoque_minimo_dias: 5,
      })
    ).rejects.toThrow("Não foi possível cadastrar o medicamento.");
  });
});
