import { beforeEach, describe, expect, it, vi } from "vitest";
import type { MedicamentoComLotes } from "@/types";

const mocks = vi.hoisted(() => ({
  atualizarMedicamento: vi.fn(),
  buscarMedicamento: vi.fn(),
  criarMedicamento: vi.fn(),
  excluirMedicamento: vi.fn(),
  listarMedicamentos: vi.fn(),
  queryClient: {
    invalidateQueries: vi.fn(),
  },
  useMutation: vi.fn(),
  useQuery: vi.fn(),
  useQueryClient: vi.fn(),
}));

vi.mock("@tanstack/react-query", () => ({
  useMutation: mocks.useMutation,
  useQuery: mocks.useQuery,
  useQueryClient: mocks.useQueryClient,
}));

vi.mock("@/services/medicamentos", () => ({
  atualizarMedicamento: mocks.atualizarMedicamento,
  buscarMedicamento: mocks.buscarMedicamento,
  criarMedicamento: mocks.criarMedicamento,
  excluirMedicamento: mocks.excluirMedicamento,
  listarMedicamentos: mocks.listarMedicamentos,
}));

import { keys } from "@/lib/query-keys";
import {
  selecionarMedicamentosComMetricas,
  useAtualizarMedicamento,
  useCriarMedicamento,
  useExcluirMedicamento,
  useMedicamento,
  useMedicamentos,
} from "./use-medicamentos";

describe("useMedicamentos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useQueryClient.mockReturnValue(mocks.queryClient);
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

  describe("useMedicamento", () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    it("consulta o medicamento pela query key e serviço correspondentes", async () => {
      mocks.buscarMedicamento.mockResolvedValue({ id: "med-1" });
      mocks.useQuery.mockImplementation((options) => options);

      useMedicamento("med-1");

      const options = mocks.useQuery.mock.calls[0][0];
      expect(options).toMatchObject({
        queryKey: keys.medicamento("med-1"),
        enabled: true,
        queryFn: expect.any(Function),
      });

      await options.queryFn();

      expect(mocks.buscarMedicamento).toHaveBeenCalledWith("med-1");
    });

    it("desabilita a consulta quando não há ID", () => {
      useMedicamento("");

      expect(mocks.useQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          queryKey: keys.medicamento(""),
          enabled: false,
        })
      );
    });
  });

  describe("useAtualizarMedicamento", () => {
    beforeEach(() => {
      vi.clearAllMocks();
      mocks.useQueryClient.mockReturnValue(mocks.queryClient);
    });

    it("usa o serviço com o ID e invalida listagem e detalhe após sucesso", async () => {
      const dados = {
        nome: "Aspirina",
        dosagem: "100 mg",
        forma: "comprimido",
        comprimidos_por_dose: 1,
        doses_por_dia: 2,
        estoque_minimo_dias: 5,
      };
      mocks.useMutation.mockImplementation((options) => options);

      useAtualizarMedicamento("med-1");

      const options = mocks.useMutation.mock.results[0].value;
      expect(options.mutationFn).toBeTypeOf("function");
      await options.mutationFn(dados);

      expect(mocks.atualizarMedicamento).toHaveBeenCalledWith("med-1", dados);
      await options.onSuccess();

      expect(mocks.queryClient.invalidateQueries).toHaveBeenCalledWith({
        queryKey: keys.medicamentos,
        exact: true,
      });
      expect(mocks.queryClient.invalidateQueries).toHaveBeenCalledWith({
        queryKey: keys.medicamento("med-1"),
      });
    });

    describe("useExcluirMedicamento", () => {
      beforeEach(() => {
        vi.clearAllMocks();
        mocks.useQueryClient.mockReturnValue(mocks.queryClient);
      });

      it("exclui pelo serviço e invalida listagem e caches de lotes", async () => {
        mocks.useMutation.mockImplementation((options) => options);

        useExcluirMedicamento();

        const options = mocks.useMutation.mock.results[0].value;
        expect(options.mutationFn).toBe(mocks.excluirMedicamento);
        await options.mutationFn("med-1");

        expect(mocks.excluirMedicamento).toHaveBeenCalledWith("med-1");
        await options.onSuccess();

        expect(mocks.queryClient.invalidateQueries).toHaveBeenCalledWith({
          queryKey: keys.medicamentos,
        });
        expect(mocks.queryClient.invalidateQueries).toHaveBeenCalledWith({
          queryKey: keys.lotesAll,
        });
      });
    });
  });

  it("cria medicamentos e invalida a query da listagem após sucesso", async () => {
    const callbacks: Promise<unknown>[] = [];
    mocks.useMutation.mockImplementation((options) => {
      if (typeof options.onSuccess === "function") {
        callbacks.push(Promise.resolve(options.onSuccess()));
      }
    });

    useCriarMedicamento();

    expect(mocks.useMutation).toHaveBeenCalledWith(
      expect.objectContaining({
        mutationFn: mocks.criarMedicamento,
        onSuccess: expect.any(Function),
      })
    );

    await Promise.all(callbacks);

    expect(mocks.queryClient.invalidateQueries).toHaveBeenCalledWith({
      queryKey: keys.medicamentos,
    });
  });
});
