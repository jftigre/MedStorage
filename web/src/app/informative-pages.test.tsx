import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import AccessDeniedPage from "./acesso-negado/page";
import ApresentacaoPage from "./(public)/apresentacao/page";
import SimuladorPage from "./(protected)/simulador/page";
import HomePage from "./page";

vi.mock("@/components/layout/header", () => ({
  Header: () => <header>MedStorage</header>,
}));

describe("páginas informativas (UC14)", () => {
  it("apresenta atalhos internos no portal", () => {
    const html = renderToStaticMarkup(<HomePage />);

    expect(html).toContain("Seus medicamentos organizados em um só lugar");
    expect(html).toContain('href="/medicamentos/novo"');
    expect(html).toContain('href="/alertas"');
    expect(html).toContain("Acesso rápido");
  });

  it("apresenta os cinco integrantes documentados no README", () => {
    const html = renderToStaticMarkup(<ApresentacaoPage />);

    expect(html).toContain("Pedro Gomes de Andrade Neto");
    expect(html).toContain("João Felipe Fiari Tigre");
    expect(html).toContain("Felipe Santos de Oliveira Flôr");
    expect(html).toContain("Lucas Francelino de Pontes");
    expect(html).toContain("Theo Nogueira Virginio");
    expect(html).toContain('href="https://github.com/jftigre/MedStorage"');
  });

  it("direciona o acesso negado ao login", () => {
    const html = renderToStaticMarkup(<AccessDeniedPage />);

    expect(html).toContain("Acesso proibido");
    expect(html).toContain('href="/login"');
    expect(html).toContain("Retornar ao login");
  });

  it("mantém o simulador como interface estática sem resultados falsos", () => {
    const html = renderToStaticMarkup(<SimuladorPage />);

    expect(html).toContain('role="status"');
    expect(html).toContain("A lógica de simulação ainda não está disponível");
    expect(html).toContain("<fieldset disabled");
    expect(html).not.toContain("Risco estimado");
    expect(html).not.toContain("Restam apenas");
  });
});
