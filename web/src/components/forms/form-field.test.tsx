import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FormField } from "./form-field";
import { FormMessage } from "./form-message";

describe("componentes de formulário", () => {
  it("associa o label ao campo e descreve os erros de forma acessível", () => {
    const html = renderToStaticMarkup(
      <FormField
        id="email"
        label="E-mail"
        error="Informe um e-mail válido."
      />
    );

    expect(html).toContain('for="email"');
    expect(html).toContain('id="email"');
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('aria-describedby="email-erro"');
    expect(html).toContain('id="email-erro" role="alert"');
  });

  it("não referencia ajuda que fica oculta enquanto um erro é exibido", () => {
    const html = renderToStaticMarkup(
      <FormField
        id="nome"
        label="Nome"
        helperText="Informe seu nome."
        error="O nome é obrigatório."
      />
    );

    expect(html).toContain('aria-describedby="nome-erro"');
    expect(html).not.toContain('id="nome-ajuda"');
  });

  it("distingue o feedback de sucesso do feedback de erro semanticamente", () => {
    const successHtml = renderToStaticMarkup(
      <FormMessage variant="success" message="Dados salvos." />
    );
    const errorHtml = renderToStaticMarkup(
      <FormMessage variant="error" message="Não foi possível salvar." />
    );

    expect(successHtml).toContain('role="status"');
    expect(successHtml).toContain("Dados salvos.");
    expect(errorHtml).toContain('role="alert"');
    expect(errorHtml).toContain("Não foi possível salvar.");
  });
});
