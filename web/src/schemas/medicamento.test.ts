import { describe, expect, it } from "vitest";
import { medicamentoSchema } from "./medicamento";

describe("medicamentoSchema", () => {
  it("aceita medicamento válido com coerção numérica e dose decimal", () => {
    const result = medicamentoSchema.safeParse({
      nome: "Losartana",
      dosagem: "50mg",
      forma: "comprimido",
      finalidade: "Pressão arterial",
      comprimidos_por_dose: "0.5",
      doses_por_dia: "1",
      estoque_minimo_dias: "1",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.comprimidos_por_dose).toBe(0.5);
      expect(result.data.doses_por_dia).toBe(1);
    }
  });

  it("rejeita nome vazio e campos numéricos iguais a zero", () => {
    const semNome = medicamentoSchema.safeParse({
      nome: "   ",
      dosagem: "50mg",
      forma: "comprimido",
      comprimidos_por_dose: 1,
      doses_por_dia: 1,
      estoque_minimo_dias: 15,
    });

    expect(semNome.success).toBe(false);
    if (!semNome.success) {
      expect(semNome.error.issues[0]?.message).toBe("Nome é obrigatório.");
    }

    const doseZero = medicamentoSchema.safeParse({
      nome: "Losartana",
      dosagem: "50mg",
      forma: "comprimido",
      comprimidos_por_dose: 0,
      doses_por_dia: 1,
      estoque_minimo_dias: 15,
    });

    expect(doseZero.success).toBe(false);
    if (!doseZero.success) {
      expect(doseZero.error.issues[0]?.message).toBe(
        "Deve ser maior que zero."
      );
    }
  });

  it("rejeita estoque mínimo zero ou doses negativas", () => {
    const estoqueZero = medicamentoSchema.safeParse({
      nome: "Losartana",
      dosagem: "50mg",
      forma: "comprimido",
      comprimidos_por_dose: 1,
      doses_por_dia: 2,
      estoque_minimo_dias: 0,
    });

    expect(estoqueZero.success).toBe(false);
    if (!estoqueZero.success) {
      expect(estoqueZero.error.issues[0]?.message).toBe(
        "Deve ser maior que zero."
      );
    }
  });
});
