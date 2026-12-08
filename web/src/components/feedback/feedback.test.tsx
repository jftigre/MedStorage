import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EmptyState } from "./empty-state";
import { ErrorState } from "./error-state";
import { Loading } from "./loading";

describe("componentes de feedback", () => {
  it("expõe o carregamento com semântica de status", () => {
    const html = renderToStaticMarkup(<Loading message="Carregando lista..." />);

    expect(html).toContain('role="status"');
    expect(html).toContain("Carregando lista...");
  });

  it("permite uma ação na mensagem de estado vazio", () => {
    const html = renderToStaticMarkup(
      <EmptyState title="Sem resultados" action={<a href="/novo">Adicionar</a>} />
    );

    expect(html).toContain("Sem resultados");
    expect(html).toContain("<h2");
    expect(html).toContain('href="/novo"');
  });

  it("permite ajustar o nível do título dentro de seções aninhadas", () => {
    const html = renderToStaticMarkup(
      <EmptyState title="Sem resultados" titleAs="h4" />
    );

    expect(html).toContain("<h4");
  });

  it("expõe erros com semântica de alerta", () => {
    const html = renderToStaticMarkup(<ErrorState message="Falha ao carregar." />);

    expect(html).toContain('role="alert"');
    expect(html).toContain("Falha ao carregar.");
  });
});
