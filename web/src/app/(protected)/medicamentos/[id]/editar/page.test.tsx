import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  useAtualizarMedicamento: vi.fn(),
  useCriarMedicamento: vi.fn(),
  useMedicamento: vi.fn(),
  useParams: vi.fn(),
  useRouter: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useParams: mocks.useParams,
  useRouter: mocks.useRouter,
}));

vi.mock("@/hooks/queries/use-medicamentos", () => ({
  useAtualizarMedicamento: mocks.useAtualizarMedicamento,
  useCriarMedicamento: mocks.useCriarMedicamento,
  useMedicamento: mocks.useMedicamento,
}));

vi.mock("@/components/medicamentos/medicamento-form", () => ({
  MedicamentoForm: ({
    existing,
  }: {
    existing: { id: string; nome: string };
  }) => <p>Formulário: {existing.id} - {existing.nome}</p>,
}));

vi.mock("@/components/lotes/lote-form", () => ({
  LoteForm: ({ medicamentoId }: { medicamentoId: string }) => (
    <p>Formulário de lote: {medicamentoId}</p>
  ),
}));

vi.mock("@/components/lotes/lista-lotes", () => ({
  ListaLotes: ({ lotes }: { lotes: Array<{ id: string }> }) => (
    <p>Lista de lotes: {lotes.length}</p>
  ),
}));

import Page from "./page";

const medicamento = {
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
  lotes: [],
};

describe("página de edição de medicamento", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useParams.mockReturnValue({ id: "med-1" });
    mocks.useRouter.mockReturnValue({ push: mocks.push });
    mocks.useCriarMedicamento.mockReturnValue({
      mutateAsync: vi.fn(),
      isPending: false,
    });
    mocks.useAtualizarMedicamento.mockReturnValue({
      mutateAsync: vi.fn(),
      isPending: false,
    });
    mocks.useMedicamento.mockReturnValue({
      data: medicamento,
      isError: false,
      isPending: false,
      error: null,
    });
  });

  it("carrega o medicamento pelo ID e renderiza os dados e a seção de lotes", () => {
    const html = renderToStaticMarkup(<Page />);

    expect(mocks.useMedicamento).toHaveBeenCalledWith("med-1");
    expect(html).toContain("Formulário: med-1 - Aspirina");
    expect(html).toContain("Formulário de lote: med-1");
    expect(html).toContain("Lotes cadastrados");
    expect(html).toContain("Lista de lotes: 0");
  });

  it("mostra o estado de carregamento enquanto busca o registro", () => {
    mocks.useMedicamento.mockReturnValue({
      data: undefined,
      isError: false,
      isPending: true,
      error: null,
    });

    const html = renderToStaticMarkup(<Page />);

    expect(html).toContain('role="status"');
    expect(html).toContain("Carregando medicamento...");
  });

  it("mostra não encontrado para IDs inexistentes ou ocultos pelo RLS", () => {
    mocks.useMedicamento.mockReturnValue({
      data: undefined,
      isError: true,
      isPending: false,
      error: new Error("Medicamento não encontrado."),
    });

    const html = renderToStaticMarkup(<Page />);

    expect(html).toContain("Medicamento não encontrado");
    expect(html).toContain(
      "Ele pode não existir ou não estar disponível para esta conta."
    );
    expect(html).toContain('href="/medicamentos"');
  });

  it("mostra erros de consulta diferentes de não encontrado", () => {
    mocks.useMedicamento.mockReturnValue({
      data: undefined,
      isError: true,
      isPending: false,
      error: new Error("Não foi possível buscar o medicamento."),
    });

    const html = renderToStaticMarkup(<Page />);

    expect(html).toContain('role="alert"');
    expect(html).toContain("Não foi possível buscar o medicamento.");
  });
});
