import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockUseCriarLote = vi.fn();

vi.mock("@/hooks/queries/use-lotes", () => ({
  useCriarLote: (medicamentoId: string) => mockUseCriarLote(medicamentoId),
}));

import { LoteForm } from "./lote-form";

describe("LoteForm (UC21)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseCriarLote.mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    });
  });

  it("renderiza os 5 campos obrigatórios com labels associados e vincula a mutation ao medicamentoId", () => {
    const html = renderToStaticMarkup(<LoteForm medicamentoId="med-99" />);

    expect(mockUseCriarLote).toHaveBeenCalledWith("med-99");
    expect(html).toContain('for="lote-validade"');
    expect(html).toContain('for="lote-quantidade"');
    expect(html).toContain('for="lote-preco"');
    expect(html).toContain('for="lote-local-compra"');
    expect(html).toContain('for="lote-em-promocao"');
    expect(html).toContain("Adicionar lote");
  });

  it("desabilita o botão e exibe feedback enquanto a mutation está em andamento", () => {
    mockUseCriarLote.mockReturnValue({
      mutate: vi.fn(),
      isPending: true,
    });

    const html = renderToStaticMarkup(<LoteForm medicamentoId="med-99" />);

    expect(html).toContain("Salvando...");
    expect(html).toContain("disabled");
  });
});