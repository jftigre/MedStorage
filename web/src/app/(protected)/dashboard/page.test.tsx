import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Lote, MedicamentoComMetricas } from "@/types";

const mocks = vi.hoisted(() => ({
  useAuth: vi.fn(),
  useMedicamentos: vi.fn(),
  usePerfil: vi.fn(),
}));

vi.mock("@/contexts/auth-context", () => ({
  useAuth: mocks.useAuth,
}));

vi.mock("@/hooks/queries", () => ({
  useMedicamentos: mocks.useMedicamentos,
}));

vi.mock("@/hooks/queries/use-perfil", () => ({
  usePerfil: mocks.usePerfil,
}));

import DashboardPage from "./page";

type MedicamentoComMetricasELotes = MedicamentoComMetricas & {
  lotes: Lote[];
};

const sampleMedicamentos: MedicamentoComMetricasELotes[] = [
  {
    id: "med-critico",
    usuario_id: "user-1",
    nome: "Medicamento crítico",
    dosagem: "10 mg",
    forma: "comprimido",
    comprimidos_por_dose: 1,
    doses_por_dia: 2,
    estoque_minimo_dias: 3,
    criado_em: "2026-01-01",
    consumoDiario: 2,
    estoqueTotal: 4,
    diasRestantes: 2,
    dataTermino: "2026-01-03",
    estaCritico: true,
    lotes: [
      {
        id: "lote-critico",
        medicamento_id: "med-critico",
        validade: "2027-01-01",
        quantidade: 4,
        preco_pago: 0,
        local_compra: "Farmácia",
        em_promocao: false,
      },
    ],
  },
  {
    id: "med-normal",
    usuario_id: "user-1",
    nome: "Medicamento normal",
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
        id: "lote-normal",
        medicamento_id: "med-normal",
        validade: "2027-01-01",
        quantidade: 40,
        preco_pago: 0,
        local_compra: "Farmácia",
        em_promocao: false,
      },
    ],
  },
];

describe("dashboard (UC23)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useAuth.mockReturnValue({
      user: {
        id: "user-1",
        email: "ana@example.com",
        nome: "Ana Maria",
        user_metadata: { nome: "Ana Maria" },
      },
    });
    mocks.useMedicamentos.mockReturnValue({
      data: sampleMedicamentos,
      isPending: false,
      isError: false,
      dataUpdatedAt: 1,
    });
    mocks.usePerfil.mockReturnValue({
      data: {
        nome: "Ana Maria",
        foto_base64: "data:image/png;base64,avatar",
      },
      isError: false,
    });
  });

  it("usa a sessão, o perfil e as métricas reais de estoque", () => {
    const html = renderToStaticMarkup(<DashboardPage />);

    expect(html).toContain("Olá, Ana!");
    expect(html).toContain('src="data:image/png;base64,avatar"');
    expect(html).toMatch(/Total de medicamentos[\s\S]*?>2<\/p>/);
    expect(html).toMatch(/Estoque crítico[\s\S]*?>1<\/p>/);
    expect(html).toContain("Medicamento crítico");
    expect(html).toContain("Restam 2 dias de estoque");
    expect(mocks.usePerfil).toHaveBeenCalledWith(true);
  });

  it("oferece estados de carregamento e erro da consulta de medicamentos", () => {
    mocks.useMedicamentos.mockReturnValueOnce({
      data: undefined,
      isPending: true,
      isError: false,
      dataUpdatedAt: 0,
    });
    expect(renderToStaticMarkup(<DashboardPage />)).toContain(
      "Carregando indicadores do estoque..."
    );

    mocks.useMedicamentos.mockReturnValueOnce({
      data: undefined,
      isPending: false,
      isError: true,
      error: new Error("Falha ao carregar medicamentos."),
      refetch: vi.fn(),
      dataUpdatedAt: 0,
    });
    const html = renderToStaticMarkup(<DashboardPage />);
    expect(html).toContain('role="alert"');
    expect(html).toContain("Falha ao carregar medicamentos.");
  });
});
