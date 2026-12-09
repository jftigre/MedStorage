import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { MedicamentoCardData } from "./medicamento-card";

const mocks = vi.hoisted(() => ({
  useExcluirMedicamento: vi.fn(),
  useMedicamentos: vi.fn(),
}));

vi.mock("@/hooks/queries/use-medicamentos", () => ({
  useExcluirMedicamento: mocks.useExcluirMedicamento,
  useMedicamentos: mocks.useMedicamentos,
}));

import {
  filtrarMedicamentosPorNome,
  MedicamentosPage,
} from "./medicamentos-page";

const medicamentos: MedicamentoCardData[] = [
  {
    id: "med-1",
    usuario_id: "user-1",
    nome: "Ácido acetilsalicílico",
    dosagem: "100 mg",
    forma: "comprimido",
    comprimidos_por_dose: 1,
    doses_por_dia: 1,
    estoque_minimo_dias: 5,
    criado_em: "2026-01-01",
    consumoDiario: 1,
    estoqueTotal: 20,
    diasRestantes: 20,
    dataTermino: "2026-01-21",
    estaCritico: false,
    lotes: [],
  },
  {
    id: "med-2",
    usuario_id: "user-1",
    nome: "Vitamina C",
    dosagem: "500 mg",
    forma: "comprimido",
    comprimidos_por_dose: 1,
    doses_por_dia: 1,
    estoque_minimo_dias: 5,
    criado_em: "2026-01-01",
    consumoDiario: 1,
    estoqueTotal: 40,
    diasRestantes: 40,
    dataTermino: "2026-02-10",
    estaCritico: false,
    lotes: [],
  },
];

describe("filtrarMedicamentosPorNome", () => {
  it("filtra por nome sem diferenciar maiúsculas e espaços externos", () => {
    expect(
      filtrarMedicamentosPorNome(medicamentos, "  VITAMINA ")
    ).toEqual([medicamentos[1]]);
  });

  it("retorna todos os medicamentos quando a busca está vazia", () => {
    expect(filtrarMedicamentosPorNome(medicamentos, "  ")).toEqual(
      medicamentos
    );
  });
});

describe("MedicamentosPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useExcluirMedicamento.mockReturnValue({
      isPending: false,
      mutateAsync: vi.fn(),
    });
  });

  it("exibe loading, erro com retry e estado vazio", () => {
    mocks.useMedicamentos.mockReturnValue({
      data: undefined,
      isPending: true,
      isError: false,
    });
    expect(renderToStaticMarkup(<MedicamentosPage />)).toContain(
      "Carregando medicamentos..."
    );

    mocks.useMedicamentos.mockReturnValue({
      data: undefined,
      isPending: false,
      isError: true,
      error: new Error("Falha ao carregar medicamentos."),
      refetch: vi.fn(),
    });
    expect(renderToStaticMarkup(<MedicamentosPage />)).toContain(
      "Falha ao carregar medicamentos."
    );
    expect(renderToStaticMarkup(<MedicamentosPage />)).toContain(
      "Tentar novamente"
    );

    mocks.useMedicamentos.mockReturnValue({
      data: [],
      isPending: false,
      isError: false,
    });
    expect(renderToStaticMarkup(<MedicamentosPage />)).toContain(
      "Nenhum medicamento cadastrado."
    );
  });

  it("exibe a busca, o atalho para cadastro e os cards recebidos do hook", () => {
    mocks.useMedicamentos.mockReturnValue({
      data: medicamentos,
      isPending: false,
      isError: false,
    });

    const html = renderToStaticMarkup(<MedicamentosPage />);

    expect(html).toContain('for="buscar-medicamentos"');
    expect(html).toContain('href="/medicamentos/novo"');
    expect(html).toContain("Ácido acetilsalicílico");
    expect(html).toContain("Vitamina C");
    expect(html).toContain("Previsão de término");
    expect(html).toContain("Excluir");
  });
});
