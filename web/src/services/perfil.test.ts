import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGetUser = vi.fn();
const mockUpdateUser = vi.fn();
const mockSingle = vi.fn();
const mockSelect = vi.fn();
const mockEq = vi.fn();
const mockUpdate = vi.fn();
const mockFrom = vi.fn();

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      getUser: mockGetUser,
      updateUser: mockUpdateUser,
    },
    from: mockFrom,
  }),
}));

import { atualizarPerfil, buscarPerfil } from "./perfil";

describe("perfil service (UC24)", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockSelect.mockImplementation(() => ({
      eq: mockEq,
      single: mockSingle,
    }));

    mockEq.mockImplementation(() => ({
      single: mockSingle,
      select: () => ({
        single: mockSingle,
      }),
    }));

    mockUpdate.mockImplementation(() => ({
      eq: mockEq,
    }));

    mockFrom.mockReturnValue({
      select: mockSelect,
      update: mockUpdate,
    });
  });

  it("busca perfil do usuário autenticado na tabela profiles", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "u1", email: "pedro@exemplo.com", user_metadata: {} } },
      error: null,
    });
    mockSingle.mockResolvedValue({
      data: {
        id: "u1",
        nome: "Pedro Neto",
        cpf: "123.456.789-00",
        telefone: "(83) 99999-1234",
        telefone_cuidador: "(83) 3222-1234",
        foto_base64: "data:image/png;base64,AAA",
        criado_em: "2026-12-01T00:00:00Z",
      },
      error: null,
    });

    const perfil = await buscarPerfil();

    expect(mockFrom).toHaveBeenCalledWith("profiles");
    expect(perfil).toEqual({
      id: "u1",
      email: "pedro@exemplo.com",
      nome: "Pedro Neto",
      cpf: "123.456.789-00",
      telefone: "(83) 99999-1234",
      telefone_cuidador: "(83) 3222-1234",
      foto_base64: "data:image/png;base64,AAA",
      criado_em: "2026-12-01T00:00:00Z",
    });
  });

  it("falha ao buscar perfil quando usuário não está autenticado", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: null },
      error: null,
    });

    await expect(buscarPerfil()).rejects.toThrow("Usuário não autenticado.");
  });

  it("atualiza dados do perfil em profiles e sincroniza nome nos metadados", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "u1", email: "pedro@exemplo.com" } },
      error: null,
    });
    mockSingle.mockResolvedValue({
      data: {
        id: "u1",
        nome: "Pedro Atualizado",
        cpf: "123.456.789-00",
        telefone: "(83) 98888-7777",
        telefone_cuidador: null,
        foto_base64: "data:image/png;base64,BBB",
        criado_em: "2026-12-01T00:00:00Z",
      },
      error: null,
    });
    mockUpdateUser.mockResolvedValue({ data: { user: {} }, error: null });

    const atualizado = await atualizarPerfil({
      nome: "  Pedro Atualizado ",
      cpf: "123.456.789-00",
      telefone: "(83) 98888-7777",
      telefone_cuidador: "",
      foto_base64: "data:image/png;base64,BBB",
    });

    expect(mockUpdate).toHaveBeenCalledWith({
      nome: "Pedro Atualizado",
      cpf: "123.456.789-00",
      telefone: "(83) 98888-7777",
      telefone_cuidador: null,
      foto_base64: "data:image/png;base64,BBB",
    });
    expect(mockUpdateUser).toHaveBeenCalledWith({
      data: { nome: "Pedro Atualizado" },
    });
    expect(atualizado.nome).toBe("Pedro Atualizado");
  });
});
