import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  useRouter: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: mocks.useRouter,
}));

import { MedicamentoForm } from "@/components/medicamentos/medicamento-form";
import Page from "./page";

describe("página de cadastro de medicamentos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useRouter.mockReturnValue({ push: mocks.push });
  });

  it("redireciona para a listagem após o formulário salvar com sucesso", () => {
    const page = Page();

    expect(page.type).toBe(MedicamentoForm);
    page.props.onSuccess();

    expect(mocks.push).toHaveBeenCalledWith("/medicamentos");
  });
});
