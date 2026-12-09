import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  mutateAsync: vi.fn(),
  useExcluirLote: vi.fn(),
}));

vi.mock("@/hooks/queries/use-lotes", () => ({
  useExcluirLote: mocks.useExcluirLote,
}));

vi.mock("@/components/ui/dialog", () => ({
  Dialog: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  DialogClose: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  DialogContent: ({ children }: { children: React.ReactNode }) => (
    <section>{children}</section>
  ),
  DialogDescription: ({ children }: { children: React.ReactNode }) => (
    <p>{children}</p>
  ),
  DialogFooter: ({ children }: { children: React.ReactNode }) => (
    <footer>{children}</footer>
  ),
  DialogHeader: ({ children }: { children: React.ReactNode }) => (
    <header>{children}</header>
  ),
  DialogTitle: ({ children }: { children: React.ReactNode }) => (
    <h2>{children}</h2>
  ),
  DialogTrigger: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
}));

import { LoteItem } from "./lote-item";

describe("LoteItem (UC22)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useExcluirLote.mockReturnValue({
      isPending: false,
      mutateAsync: mocks.mutateAsync,
    });
  });

  it("exibe os dados do lote e a confirmação de exclusão", () => {
    const html = renderToStaticMarkup(
      <LoteItem
        lote={{
          id: "lote-1",
          medicamento_id: "med-1",
          validade: "2027-08-15",
          quantidade: 30,
          preco_pago: 24.9,
          local_compra: "Farmácia Central",
          em_promocao: true,
        }}
      />
    );

    expect(mocks.useExcluirLote).toHaveBeenCalledWith("med-1");
    expect(html).toContain("15/08/2027");
    expect(html).toContain("30 unidades");
    expect(html).toContain("Farmácia Central");
    expect(html).toContain("Promoção");
    expect(html).toContain('aria-label="Excluir lote com validade 15/08/2027"');
    expect(html).toContain("Excluir lote?");
    expect(html).toContain("Cancelar");
    expect(html).toContain("Excluir lote");
  });

  it("desabilita os botões e exibe estado de carregamento durante a exclusão", () => {
    mocks.useExcluirLote.mockReturnValue({
      isPending: true,
      mutateAsync: mocks.mutateAsync,
    });

    const html = renderToStaticMarkup(
      <LoteItem
        lote={{
          id: "lote-2",
          medicamento_id: "med-1",
          validade: "2027-09-01",
          quantidade: 1,
          preco_pago: 0,
          local_compra: "",
          em_promocao: false,
        }}
      />
    );

    expect(html).toContain("1 unidade");
    expect(html).toContain("Não informado");
    expect(html).not.toContain("Promoção");
    expect(html).toContain("Excluindo...");
    expect(html).toContain("disabled");
  });
});
