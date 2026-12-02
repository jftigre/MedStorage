import { describe, expect, it } from "vitest";
import {
  REGEX_CPF,
  REGEX_DATA_ISO,
  REGEX_EMAIL,
  REGEX_TELEFONE,
} from "./regex";

describe("expressões regulares nomeadas", () => {
  it("valida formatos de e-mail", () => {
    expect(REGEX_EMAIL.test("ana@medstorage.com")).toBe(true);
    expect(REGEX_EMAIL.test("a@b.c")).toBe(true);
    expect(REGEX_EMAIL.test("ana@medstorage")).toBe(false);
    expect(REGEX_EMAIL.test("ana.medstorage.com")).toBe(false);
    expect(REGEX_EMAIL.test("ana @medstorage.com")).toBe(false);
  });

  it("valida formatos de telefone com DDD (8 e 9 dígitos)", () => {
    expect(REGEX_TELEFONE.test("(83) 99999-1234")).toBe(true);
    expect(REGEX_TELEFONE.test("(83) 3222-1234")).toBe(true);
    expect(REGEX_TELEFONE.test("83999991234")).toBe(false);
    expect(REGEX_TELEFONE.test("(83)99999-1234")).toBe(false);
    expect(REGEX_TELEFONE.test("(83) 999-1234")).toBe(false);
  });

  it("valida formato de CPF com pontuação", () => {
    expect(REGEX_CPF.test("123.456.789-00")).toBe(true);
    expect(REGEX_CPF.test("12345678900")).toBe(false);
    expect(REGEX_CPF.test("123.456.789-0")).toBe(false);
  });

  it("valida formato de data ISO AAAA-MM-DD", () => {
    expect(REGEX_DATA_ISO.test("2026-12-31")).toBe(true);
    expect(REGEX_DATA_ISO.test("31/12/2026")).toBe(false);
  });
});
