import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  mutateAsync: vi.fn(),
  useExcluirMedicamento: vi.fn(),
}));

vi.mock("@/hooks/queries/use-medicamentos", () => ({
  useExcluirMedicamento: mocks.useExcluirMedicamento,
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

import { ConfirmarExclusao } from "./confirmar-exclusao";

describe("ConfirmarExclusao", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useExcluirMedicamento.mockReturnValue({
      isPending: false,
      mutateAsync: mocks.mutateAsync,
    });
  });

  it("solicita confirmação e deixa Cancelar como foco inicial", () => {
    const html = renderToStaticMarkup(
      <ConfirmarExclusao medicamentoId="med-1" nome="Aspirina" />
    );

    expect(html).toContain('aria-label="Excluir Aspirina"');
    expect(html).toContain("Excluir medicamento?");
    expect(html).toContain(
      "Tem certeza de que deseja excluir Aspirina? Os lotes associados também serão removidos."
    );
    expect(html).toContain('autofocus=""');
    expect(html).toContain("Cancelar");
    expect(html).toContain("Excluir medicamento");
  });
});
