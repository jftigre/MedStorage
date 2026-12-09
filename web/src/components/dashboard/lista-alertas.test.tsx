import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { AlertaValidade } from "./lista-alertas";
import { ListaAlertas } from "./lista-alertas";

const alertas: AlertaValidade[] = [
  {
    medicamentoNome: "Medicamento vencido",
    diasAteVencimento: -2,
    lote: {
      id: "lote-vencido",
      medicamento_id: "med-1",
      validade: "2026-12-06",
      quantidade: 12,
      preco_pago: 0,
      local_compra: "",
      em_promocao: false,
    },
  },
  {
    medicamentoNome: "Medicamento próximo do vencimento",
    diasAteVencimento: 30,
    lote: {
      id: "lote-proximo",
      medicamento_id: "med-2",
      validade: "2027-01-07",
      quantidade: 8,
      preco_pago: 0,
      local_compra: "",
      em_promocao: false,
    },
  },
];

describe("ListaAlertas", () => {
  it("exibe medicamento, validade, quantidade, prazo e badges por estado", () => {
    const html = renderToStaticMarkup(<ListaAlertas alertas={alertas} />);

    expect(html).toContain('aria-live="polite"');
    expect(html).toContain("Medicamento vencido");
    expect(html).toContain("Medicamento próximo do vencimento");
    expect(html).toContain("06/12/2026");
    expect(html).toContain("Quantidade: 12");
    expect(html).toContain("Vencido há 2 dias");
    expect(html).toContain("bg-danger-100");
    expect(html).toContain("Vence em 30 dias");
    expect(html).toContain("bg-warn-100");
  });

  it("indica lotes com validade no dia atual", () => {
    const html = renderToStaticMarkup(
      <ListaAlertas alertas={[{ ...alertas[0], diasAteVencimento: 0 }]} />
    );

    expect(html).toContain("Vence hoje");
    expect(html).toContain("A vencer");
  });
});
