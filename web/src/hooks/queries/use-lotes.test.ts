import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  criarLote: vi.fn(),
  excluirLote: vi.fn(),
  queryClient: {
    invalidateQueries: vi.fn(),
  },
  useMutation: vi.fn(),
  useQueryClient: vi.fn(),
}));

vi.mock("@tanstack/react-query", () => ({
  useMutation: mocks.useMutation,
  useQueryClient: mocks.useQueryClient,
}));

vi.mock("@/services/lotes", () => ({
  criarLote: mocks.criarLote,
  excluirLote: mocks.excluirLote,
}));

import { keys } from "@/lib/query-keys";
import { useCriarLote, useExcluirLote } from "./use-lotes";

describe("useLotes hooks", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useQueryClient.mockReturnValue(mocks.queryClient);
    mocks.queryClient.invalidateQueries.mockResolvedValue(undefined);
  });

  it("useCriarLote envia medicamento_id e invalida caches de medicamento e lotes", async () => {
    let config:
      | {
          mutationFn: (dados: {
            validade: string;
            quantidade: number;
            preco_pago: number;
            local_compra: string;
            em_promocao: boolean;
          }) => Promise<unknown>;
          onSuccess: () => Promise<void>;
        }
      | undefined;

    mocks.useMutation.mockImplementation((options) => {
      config = options;
      return options;
    });

    useCriarLote("med-1");

    expect(config).toBeDefined();
    await config!.mutationFn({
      validade: "2027-08-15",
      quantidade: 10,
      preco_pago: 15,
      local_compra: "Farmácia",
      em_promocao: false,
    });

    expect(mocks.criarLote).toHaveBeenCalledWith({
      medicamento_id: "med-1",
      validade: "2027-08-15",
      quantidade: 10,
      preco_pago: 15,
      local_compra: "Farmácia",
      em_promocao: false,
    });

    await config!.onSuccess();

    expect(mocks.queryClient.invalidateQueries).toHaveBeenCalledWith({
      queryKey: keys.medicamento("med-1"),
    });
    expect(mocks.queryClient.invalidateQueries).toHaveBeenCalledWith({
      queryKey: keys.medicamentos,
    });
    expect(mocks.queryClient.invalidateQueries).toHaveBeenCalledWith({
      queryKey: keys.lotes("med-1"),
    });
    expect(mocks.queryClient.invalidateQueries).toHaveBeenCalledWith({
      queryKey: keys.lotesAll,
    });
  });

  it("useExcluirLote chama excluirLote e invalida caches de medicamentos e lotes", async () => {
    let config:
      | {
          mutationFn: (loteId: string) => Promise<void>;
          onSuccess: () => Promise<void>;
        }
      | undefined;

    mocks.useMutation.mockImplementation((options) => {
      config = options;
      return options;
    });

    useExcluirLote("med-1");

    expect(config).toBeDefined();
    await config!.mutationFn("lote-9");

    expect(mocks.excluirLote).toHaveBeenCalledWith("lote-9");

    await config!.onSuccess();

    expect(mocks.queryClient.invalidateQueries).toHaveBeenCalledWith({
      queryKey: keys.medicamento("med-1"),
    });
    expect(mocks.queryClient.invalidateQueries).toHaveBeenCalledWith({
      queryKey: keys.medicamentos,
    });
    expect(mocks.queryClient.invalidateQueries).toHaveBeenCalledWith({
      queryKey: keys.lotes("med-1"),
    });
    expect(mocks.queryClient.invalidateQueries).toHaveBeenCalledWith({
      queryKey: keys.lotesAll,
    });
  });
});
