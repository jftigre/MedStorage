import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("./lote-item", () => ({
  LoteItem: ({ lote }: { lote: { id: string; validade: string } }) => (
    <li>
      Lote {lote.id} - {lote.validade}
    </li>
  ),
}));

import { ListaLotes } from "./lista-lotes";

describe("ListaLotes (UC22)", () => {
  it("exibe estado vazio quando não há lotes cadastrados", () => {
    const html = renderToStaticMarkup(<ListaLotes lotes={[]} />);

    expect(html).toContain("Nenhum lote cadastrado");
    expect(html).toContain(
      "Adicione um lote acima para acompanhar a validade e o estoque."
    );
  });

  it("renderiza a lista de lotes vinculados ao medicamento", () => {
    const html = renderToStaticMarkup(
      <ListaLotes
        lotes={[
          {
            id: "lote-1",
            medicamento_id: "med-1",
            validade: "2027-08-15",
            quantidade: 20,
            preco_pago: 15,
            local_compra: "Farmácia",
            em_promocao: false,
          },
          {
            id: "lote-2",
            medicamento_id: "med-1",
            validade: "2027-10-01",
            quantidade: 10,
            preco_pago: 12,
            local_compra: "Drogaria",
            em_promocao: true,
          },
        ]}
      />
    );

    expect(html).toContain("Lote lote-1 - 2027-08-15");
    expect(html).toContain("Lote lote-2 - 2027-10-01");
  });
});
