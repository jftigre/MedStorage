import { describe, expect, it } from "vitest";
import type { Lote, Medicamento } from "@/types";
import {
  calcularConsumoDiario,
  calcularEstoqueTotal,
  enriquecerMedicamentosComMetricas,
  lotesVencidosOuAVencer,
} from "./calculosEstoque";

const hoje = new Date(2026, 0, 1, 12);

function criarMedicamento(
  overrides: Partial<Medicamento> = {}
): Medicamento {
  return {
    id: "medicamento-1",
    usuario_id: "usuario-1",
    nome: "Medicamento",
    dosagem: "10 mg",
    forma: "comprimido",
    comprimidos_por_dose: 1,
    doses_por_dia: 1,
    estoque_minimo_dias: 3,
    criado_em: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

function criarLote(
  id: string,
  medicamento_id: string,
  quantidade: number,
  validade = "2026-12-31"
): Lote {
  return {
    id,
    medicamento_id,
    validade,
    quantidade,
    preco_pago: 0,
    local_compra: "",
    em_promocao: false,
  };
}

describe("cálculos de estoque", () => {
  it("calcula o consumo diário", () => {
    expect(
      calcularConsumoDiario({
        comprimidos_por_dose: 2,
        doses_por_dia: 3,
      })
    ).toBe(6);
  });

  it("soma o estoque dos lotes e retorna zero para uma lista vazia", () => {
    expect(calcularEstoqueTotal([])).toBe(0);
    expect(
      calcularEstoqueTotal([
        criarLote("lote-1", "medicamento-1", 4),
        criarLote("lote-2", "medicamento-1", 5),
      ])
    ).toBe(9);
  });

  it("calcula métricas por medicamento, previsão e criticidade", () => {
    const medicamentos = [
      criarMedicamento({
        id: "medicamento-1",
        comprimidos_por_dose: 2,
        doses_por_dia: 2,
        estoque_minimo_dias: 3,
      }),
      criarMedicamento({
        id: "medicamento-2",
        comprimidos_por_dose: 1,
        doses_por_dia: 1,
        estoque_minimo_dias: 3,
      }),
    ];
    const lotes = [
      criarLote("lote-1", "medicamento-1", 5),
      criarLote("lote-2", "medicamento-1", 7),
      criarLote("lote-3", "medicamento-2", 6),
    ];

    expect(enriquecerMedicamentosComMetricas(medicamentos, lotes, hoje)).toEqual(
      [
        {
          ...medicamentos[0],
          consumoDiario: 4,
          estoqueTotal: 12,
          diasRestantes: 3,
          dataTermino: "2026-01-04",
          estaCritico: true,
        },
        {
          ...medicamentos[1],
          consumoDiario: 1,
          estoqueTotal: 6,
          diasRestantes: 6,
          dataTermino: "2026-01-07",
          estaCritico: false,
        },
      ]
    );
  });

  it("retorna zero dias e não avança a previsão quando o consumo é zero", () => {
    const medicamento = criarMedicamento({
      comprimidos_por_dose: 0,
      doses_por_dia: 0,
      estoque_minimo_dias: 3,
    });

    expect(
      enriquecerMedicamentosComMetricas(
        [medicamento],
        [criarLote("lote-1", medicamento.id, 12)],
        hoje
      )[0]
    ).toMatchObject({
      consumoDiario: 0,
      estoqueTotal: 12,
      diasRestantes: 0,
      dataTermino: "2026-01-01",
      estaCritico: true,
    });
  });

  it("inclui lotes vencidos e com validade até 30 dias, excluindo inválidos", () => {
    const lotes = [
      criarLote("vencido", "medicamento-1", 1, "2025-12-31"),
      criarLote("vence-hoje", "medicamento-1", 1, "2026-01-01"),
      criarLote("limite-30", "medicamento-1", 1, "2026-01-31"),
      criarLote("fora-do-limite", "medicamento-1", 1, "2026-02-01"),
      criarLote("data-invalida", "medicamento-1", 1, "data-invalida"),
    ];

    expect(
      lotesVencidosOuAVencer(lotes, hoje).map((lote) => lote.id)
    ).toEqual(["vencido", "vence-hoje", "limite-30"]);
  });

  it("respeita o limite de dias informado e aceita lista vazia", () => {
    expect(lotesVencidosOuAVencer([], hoje)).toEqual([]);
    expect(
      lotesVencidosOuAVencer(
        [
          criarLote("limite-5", "medicamento-1", 1, "2026-01-06"),
          criarLote("fora-do-limite", "medicamento-1", 1, "2026-01-07"),
        ],
        hoje,
        5
      ).map((lote) => lote.id)
    ).toEqual(["limite-5"]);
  });
});
