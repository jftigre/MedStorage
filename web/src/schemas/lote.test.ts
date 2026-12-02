import { describe, expect, it } from "vitest";
import { loteSchema } from "./lote";

describe("loteSchema", () => {
  it("aceita lote válido inclusive com preço zero e quantidade mínima 1", () => {
    const result = loteSchema.safeParse({
      validade: "2027-05-20",
      quantidade: "1",
      preco_pago: "0",
      local_compra: "Farmácia Popular",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.quantidade).toBe(1);
      expect(result.data.preco_pago).toBe(0);
      expect(result.data.em_promocao).toBe(false);
    }
  });

  it("rejeita data fora do formato ou inexistente no calendário", () => {
    const formatoInvalido = loteSchema.safeParse({
      validade: "20/05/2027",
      quantidade: 10,
      preco_pago: 15,
      local_compra: "Farmácia",
    });

    expect(formatoInvalido.success).toBe(false);
    if (!formatoInvalido.success) {
      expect(formatoInvalido.error.issues[0]?.message).toBe(
        "Informe a validade no formato AAAA-MM-DD."
      );
    }

    const dataInexistente = loteSchema.safeParse({
      validade: "2026-02-30",
      quantidade: 10,
      preco_pago: 15,
      local_compra: "Farmácia",
    });

    expect(dataInexistente.success).toBe(false);
    if (!dataInexistente.success) {
      expect(dataInexistente.error.issues[0]?.message).toBe(
        "Informe uma data de validade válida."
      );
    }
  });

  it("rejeita quantidade <= 0 e preço negativo", () => {
    const qtdZero = loteSchema.safeParse({
      validade: "2027-05-20",
      quantidade: 0,
      preco_pago: 10,
      local_compra: "Farmácia",
    });

    expect(qtdZero.success).toBe(false);
    if (!qtdZero.success) {
      expect(qtdZero.error.issues[0]?.message).toBe(
        "Deve ser maior que zero."
      );
    }

    const precoNegativo = loteSchema.safeParse({
      validade: "2027-05-20",
      quantidade: 10,
      preco_pago: -0.01,
      local_compra: "Farmácia",
    });

    expect(precoNegativo.success).toBe(false);
    if (!precoNegativo.success) {
      expect(precoNegativo.error.issues[0]?.message).toBe(
        "O preço não pode ser negativo."
      );
    }
  });
});
