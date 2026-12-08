import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  useCriarMedicamento: vi.fn(),
  mutateAsync: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mocks.push }),
}));

vi.mock("@/hooks/queries/use-medicamentos", () => ({
  useCriarMedicamento: mocks.useCriarMedicamento,
}));

import { MedicamentoForm } from "./medicamento-form";

describe("MedicamentoForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useCriarMedicamento.mockReturnValue({
      mutateAsync: mocks.mutateAsync,
      isPending: false,
    });
  });

  it("renderiza os campos do cadastro e o preview de consumo", () => {
    const html = renderToStaticMarkup(<MedicamentoForm />);

    expect(html).toContain('name="nome"');
    expect(html).toContain('name="dosagem"');
    expect(html).toContain('name="forma"');
    expect(html).toContain('name="finalidade"');
    expect(html).toContain('name="comprimidos_por_dose"');
    expect(html).toContain('name="doses_por_dia"');
    expect(html).toContain('name="estoque_minimo_dias"');
    expect(html).toContain("Consumo diário previsto:");
    expect(html).toContain("1 unidades");
  });
});
