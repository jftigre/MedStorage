import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Lote, MedicamentoComMetricas } from "@/types";

const mocks = vi.hoisted(() => ({
  useMedicamentos: vi.fn(),
}));

vi.mock("@/hooks/queries", () => ({
  useMedicamentos: mocks.useMedicamentos,
}));

import AlertasPage from "./page";

type MedicamentoComMetricasELotes = MedicamentoComMetricas & {
  lotes: Lote[];
};

const medicamentos: MedicamentoComMetricasELotes[] = [
  {
    id: "med-critico",
    usuario_id: "user-1",
    nome: "Medicamento crítico",
    dosagem: "10 mg",
    forma: "comprimido",
    comprimidos_por_dose: 1,
    doses_por_dia: 2,
    estoque_minimo_dias: 5,
    criado_em: "2026-01-01",
    consumoDiario: 2,
    estoqueTotal: 4,
    diasRestantes: 2,
    dataTermino: "2026-01-03",
    estaCritico: true,
    lotes: [
      {
        id: "lote-proximo",
        medicamento_id: "med-critico",
        validade: "2026-12-11",
        quantidade: 4,
        preco_pago: 0,
        local_compra: "Farmácia",
        em_promocao: false,
      },
      {
        id: "lote-fora-do-limite",
        medicamento_id: "med-critico",
        validade: "2027-01-08",
        quantidade: 2,
        preco_pago: 0,
        local_compra: "Farmácia",
        em_promocao: false,
      },
    ],
  },
  {
    id: "med-vencido",
    usuario_id: "user-1",
    nome: "Medicamento vencido",
    dosagem: "20 mg",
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
    lotes: [
      {
        id: "lote-vencido",
        medicamento_id: "med-vencido",
        validade: "2026-12-06",
        quantidade: 40,
        preco_pago: 0,
        local_compra: "Farmácia",
        em_promocao: false,
      },
    ],
  },
];

describe("página de alertas", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 8, 12));
    vi.clearAllMocks();
    mocks.useMedicamentos.mockReturnValue({
      data: medicamentos,
      isPending: false,
      isError: false,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("mostra alertas de reposição e validade usando os medicamentos consultados", () => {
    const html = renderToStaticMarkup(<AlertasPage />);

    expect(mocks.useMedicamentos).toHaveBeenCalledOnce();
    expect(html).toContain("Medicamento crítico");
    expect(html).toContain("Restam 2 dias de estoque");
    expect(html).toContain("Medicamento vencido");
    expect(html).toContain("Vencido há 2 dias");
    expect(html).toContain("Vence em 3 dias");
    expect(html).not.toContain("31 dias");
  });

  it("exibe o estado de carregamento da consulta", () => {
    mocks.useMedicamentos.mockReturnValueOnce({
      data: undefined,
      isPending: true,
      isError: false,
    });

    expect(renderToStaticMarkup(<AlertasPage />)).toContain(
      "Carregando alertas..."
    );
  });

  it("expõe erro e ação para tentar novamente", () => {
    mocks.useMedicamentos.mockReturnValueOnce({
      data: undefined,
      isPending: false,
      isError: true,
      error: new Error("Falha ao carregar medicamentos."),
      refetch: vi.fn(),
    });

    const html = renderToStaticMarkup(<AlertasPage />);

    expect(html).toContain('role="alert"');
    expect(html).toContain("Falha ao carregar medicamentos.");
    expect(html).toContain("Tentar novamente");
  });

  it("mostra estados vazios quando não há alertas", () => {
    mocks.useMedicamentos.mockReturnValueOnce({
      data: [],
      isPending: false,
      isError: false,
    });

    const html = renderToStaticMarkup(<AlertasPage />);

    expect(html).toContain("Nenhuma reposição necessária.");
    expect(html).toContain("Nenhum lote vencido ou próximo do vencimento.");
  });
});
