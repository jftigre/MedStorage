import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  useAtualizarMedicamento: vi.fn(),
  useCriarMedicamento: vi.fn(),
  mutateAsyncCriar: vi.fn(),
  mutateAsyncAtualizar: vi.fn(),
}));

vi.mock("@/hooks/queries/use-medicamentos", () => ({
  useAtualizarMedicamento: mocks.useAtualizarMedicamento,
  useCriarMedicamento: mocks.useCriarMedicamento,
}));

import { MedicamentoForm } from "./medicamento-form";

describe("MedicamentoForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useCriarMedicamento.mockReturnValue({
      mutateAsync: mocks.mutateAsyncCriar,
      isPending: false,
    });
    mocks.useAtualizarMedicamento.mockReturnValue({
      mutateAsync: mocks.mutateAsyncAtualizar,
      isPending: false,
    });
  });

  it("renderiza os campos do cadastro e o preview de consumo", () => {
    const html = renderToStaticMarkup(<MedicamentoForm onSuccess={vi.fn()} />);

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

  it("preenche os valores atuais e prepara a mutation do medicamento existente", () => {
    const existing = {
      id: "med-1",
      usuario_id: "user-1",
      nome: "Aspirina",
      dosagem: "100 mg",
      forma: "comprimido",
      finalidade: "Dor",
      comprimidos_por_dose: 2,
      doses_por_dia: 3,
      estoque_minimo_dias: 10,
      criado_em: "2026-01-01T00:00:00.000Z",
    };

    const html = renderToStaticMarkup(
      <MedicamentoForm existing={existing} onSuccess={vi.fn()} />
    );

    expect(html).toContain("Editar medicamento");
    expect(html).toContain('name="nome"');
    expect(html).toContain("6 unidades");
    expect(mocks.useAtualizarMedicamento).toHaveBeenCalledWith("med-1");
  });
});
