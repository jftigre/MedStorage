import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  getUser: vi.fn(),
  insert: vi.fn(),
  delete: vi.fn(),
  order: vi.fn(),
  single: vi.fn(),
  select: vi.fn(),
  update: vi.fn(),
  eq: vi.fn(),
}));

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      getUser: mocks.getUser,
    },
    from: mocks.from,
  }),
}));

import {
  atualizarMedicamento,
  buscarMedicamento,
  criarMedicamento,
  excluirMedicamento,
  listarMedicamentos,
} from "./medicamentos";

describe("listarMedicamentos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.from.mockReturnValue({
      insert: mocks.insert,
      delete: mocks.delete,
      select: mocks.select,
      update: mocks.update,
    });
    mocks.insert.mockReturnValue({ select: mocks.select });
    mocks.select.mockImplementation(() => ({
      order: mocks.order,
      eq: mocks.eq,
      single: mocks.single,
    }));
    mocks.eq.mockReturnValue({ single: mocks.single, select: mocks.select });
    mocks.update.mockReturnValue({ eq: mocks.eq });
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
      delete: mocks.delete,
      select: mocks.select,
      update: mocks.update,
    });
    mocks.insert.mockReturnValue({ select: mocks.select });
    mocks.select.mockReturnValue({ single: mocks.single });
    mocks.update.mockReturnValue({ eq: mocks.eq });
    mocks.eq.mockReturnValue({ single: mocks.single, select: mocks.select });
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

describe("buscarMedicamento", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.from.mockReturnValue({
      select: mocks.select,
    });
    mocks.select.mockReturnValue({ eq: mocks.eq });
    mocks.eq.mockReturnValue({ single: mocks.single });
  });

  it("busca medicamento por ID, inclui lotes e mapeia o resultado", async () => {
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
        lotes: [],
      },
      error: null,
    });

    await expect(buscarMedicamento("medicamento-1")).resolves.toEqual({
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
      lotes: [],
    });

    expect(mocks.from).toHaveBeenCalledWith("medicamentos");
    expect(mocks.select).toHaveBeenCalledWith("*, lotes(*)");
    expect(mocks.eq).toHaveBeenCalledWith("id", "medicamento-1");
    expect(mocks.single).toHaveBeenCalledOnce();
  });

  it("informa quando o medicamento não existe ou não pertence ao usuário", async () => {
    mocks.single.mockResolvedValue({
      data: null,
      error: { code: "PGRST116", message: "Nenhuma linha encontrada." },
    });

    await expect(buscarMedicamento("medicamento-ausente")).rejects.toThrow(
      "Medicamento não encontrado."
    );
  });

  it("lança erro explícito para falhas de consulta", async () => {
    mocks.single.mockResolvedValue({
      data: null,
      error: { code: "08006", message: "Erro de conexão." },
    });

    await expect(buscarMedicamento("medicamento-1")).rejects.toThrow(
      "Não foi possível buscar o medicamento."
    );
  });
});

describe("atualizarMedicamento", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.from.mockReturnValue({
      update: mocks.update,
    });
    mocks.update.mockReturnValue({ eq: mocks.eq });
    mocks.eq.mockReturnValue({ select: mocks.select });
    mocks.select.mockReturnValue({ single: mocks.single });
  });

  it("atualiza o medicamento e normaliza finalidade vazia", async () => {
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
      atualizarMedicamento("medicamento-1", {
        nome: "Aspirina",
        dosagem: "100 mg",
        forma: "comprimido",
        finalidade: "",
        comprimidos_por_dose: 1,
        doses_por_dia: 2,
        estoque_minimo_dias: 5,
      })
    ).resolves.toMatchObject({
      id: "medicamento-1",
      finalidade: undefined,
    });

    expect(mocks.from).toHaveBeenCalledWith("medicamentos");
    expect(mocks.update).toHaveBeenCalledWith({
      nome: "Aspirina",
      dosagem: "100 mg",
      forma: "comprimido",
      finalidade: null,
      comprimidos_por_dose: 1,
      doses_por_dia: 2,
      estoque_minimo_dias: 5,
    });
    expect(mocks.eq).toHaveBeenCalledWith("id", "medicamento-1");
    expect(mocks.select).toHaveBeenCalledOnce();
    expect(mocks.single).toHaveBeenCalledOnce();
  });

  it("informa quando o medicamento não existe ou não pertence ao usuário", async () => {
    mocks.single.mockResolvedValue({
      data: null,
      error: { code: "PGRST116", message: "Nenhuma linha encontrada." },
    });

    await expect(
      atualizarMedicamento("medicamento-ausente", {
        nome: "Aspirina",
        dosagem: "100 mg",
        forma: "comprimido",
        comprimidos_por_dose: 1,
        doses_por_dia: 2,
        estoque_minimo_dias: 5,
      })
    ).rejects.toThrow("Medicamento não encontrado.");
  });

  it("lança erro explícito para falhas de atualização", async () => {
    mocks.single.mockResolvedValue({
      data: null,
      error: { code: "08006", message: "Erro de conexão." },
    });

    await expect(
      atualizarMedicamento("medicamento-1", {
        nome: "Aspirina",
        dosagem: "100 mg",
        forma: "comprimido",
        comprimidos_por_dose: 1,
        doses_por_dia: 2,
        estoque_minimo_dias: 5,
      })
    ).rejects.toThrow("Não foi possível atualizar o medicamento.");
  });
});

describe("excluirMedicamento", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.from.mockReturnValue({
      delete: mocks.delete,
    });
    mocks.delete.mockReturnValue({ eq: mocks.eq });
    mocks.eq.mockReturnValue({ select: mocks.select });
    mocks.select.mockReturnValue({ single: mocks.single });
  });

  it("exclui o medicamento pelo ID e confirma a linha afetada", async () => {
    mocks.single.mockResolvedValue({
      data: { id: "medicamento-1" },
      error: null,
    });

    await expect(excluirMedicamento("medicamento-1")).resolves.toBeUndefined();

    expect(mocks.from).toHaveBeenCalledWith("medicamentos");
    expect(mocks.delete).toHaveBeenCalledOnce();
    expect(mocks.eq).toHaveBeenCalledWith("id", "medicamento-1");
    expect(mocks.select).toHaveBeenCalledWith("id");
    expect(mocks.single).toHaveBeenCalledOnce();
  });

  it("informa quando o medicamento não existe ou não pertence ao usuário", async () => {
    mocks.single.mockResolvedValue({
      data: null,
      error: { code: "PGRST116", message: "Nenhuma linha encontrada." },
    });

    await expect(excluirMedicamento("medicamento-ausente")).rejects.toThrow(
      "Medicamento não encontrado."
    );
  });

  it("lança erro explícito quando o Supabase falha ao excluir", async () => {
    mocks.single.mockResolvedValue({
      data: null,
      error: { code: "08006", message: "Erro de conexão." },
    });

    await expect(excluirMedicamento("medicamento-1")).rejects.toThrow(
      "Não foi possível excluir o medicamento."
    );
  });
});
