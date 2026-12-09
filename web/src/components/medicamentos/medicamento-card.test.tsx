import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { MedicamentoCardData } from "./medicamento-card";

const mocks = vi.hoisted(() => ({
  useExcluirMedicamento: vi.fn(),
}));

vi.mock("@/hooks/queries/use-medicamentos", () => ({
  useExcluirMedicamento: mocks.useExcluirMedicamento,
}));

import { MedicamentoCard } from "./medicamento-card";

function validadeEmDias(dias: number): string {
  const data = new Date();
  data.setHours(12, 0, 0, 0);
  data.setDate(data.getDate() + dias);

  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");

  return `${ano}-${mes}-${dia}`;
}

function criarMedicamento(
  overrides: Partial<MedicamentoCardData> = {}
): MedicamentoCardData {
  return {
    id: "medicamento-1",
    usuario_id: "usuario-1",
    nome: "Medicamento",
    dosagem: "10 mg",
    forma: "comprimido",
    comprimidos_por_dose: 1,
    doses_por_dia: 1,
    estoque_minimo_dias: 5,
    criado_em: "2026-01-01T00:00:00.000Z",
    consumoDiario: 1,
    estoqueTotal: 60,
    diasRestantes: 60,
    dataTermino: "2026-03-02",
    estaCritico: false,
    lotes: [
      {
        id: "lote-1",
        medicamento_id: "medicamento-1",
        validade: "2099-12-31",
        quantidade: 60,
        preco_pago: 0,
        local_compra: "",
        em_promocao: false,
      },
    ],
    ...overrides,
  };
}

describe("MedicamentoCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useExcluirMedicamento.mockReturnValue({
      isPending: false,
      mutateAsync: vi.fn(),
    });
  });

  it("exibe as métricas e o link de edição do medicamento", () => {
    const html = renderToStaticMarkup(
      <MedicamentoCard medicamento={criarMedicamento()} />
    );

    expect(html).toContain("Medicamento");
    expect(html).toContain("Estoque disponível");
    expect(html).toContain("60 unidades");
    expect(html).toContain("Consumo diário");
    expect(html).toContain("Dias restantes");
    expect(html).toContain("Previsão de término");
    expect(html).toContain('href="/medicamentos/medicamento-1/editar"');
    expect(html).toContain("Estoque normal");
    expect(html).toContain("bg-ok-100");
    expect(html).toContain('aria-label="Excluir Medicamento"');
  });

  it("usa badge vermelho quando não há estoque ou há lote vencido", () => {
    const semEstoque = renderToStaticMarkup(
      <MedicamentoCard
        medicamento={criarMedicamento({
          estoqueTotal: 0,
          diasRestantes: 0,
          lotes: [],
        })}
      />
    );
    const loteVencido = renderToStaticMarkup(
      <MedicamentoCard
        medicamento={criarMedicamento({
          lotes: [
            {
              id: "lote-vencido",
              medicamento_id: "medicamento-1",
              validade: validadeEmDias(-1),
              quantidade: 60,
              preco_pago: 0,
              local_compra: "",
              em_promocao: false,
            },
          ],
        })}
      />
    );

    expect(semEstoque).toContain("Sem estoque");
    expect(semEstoque).toContain("bg-danger-100");
    expect(loteVencido).toContain("Lote vencido");
    expect(loteVencido).toContain("bg-danger-100");
  });

  it("usa badge âmbar para estoque crítico ou lote vencendo em até 30 dias", () => {
    const estoqueCritico = renderToStaticMarkup(
      <MedicamentoCard
        medicamento={criarMedicamento({
          diasRestantes: 4,
          estaCritico: true,
        })}
      />
    );
    const loteVencendo = renderToStaticMarkup(
      <MedicamentoCard
        medicamento={criarMedicamento({
          lotes: [
            {
              id: "lote-proximo",
              medicamento_id: "medicamento-1",
              validade: validadeEmDias(15),
              quantidade: 60,
              preco_pago: 0,
              local_compra: "",
              em_promocao: false,
            },
          ],
        })}
      />
    );

    expect(estoqueCritico).toContain("Atenção");
    expect(estoqueCritico).toContain("bg-warn-100");
    expect(loteVencendo).toContain("Atenção");
    expect(loteVencendo).toContain("bg-warn-100");
  });
});
