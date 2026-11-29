import { describe, expect, it } from "vitest";
import { makeQueryClient } from "./query-client";
import { keys, queryKeys } from "./query-keys";

describe("query-keys (keys / queryKeys)", () => {
  it("gera tuplas imutáveis padronizadas para medicamentos, lotes e perfil", () => {
    expect(keys.medicamentos).toEqual(["medicamentos"]);
    expect(keys.medicamento("med-42")).toEqual(["medicamentos", "med-42"]);
    expect(keys.lotesAll).toEqual(["lotes"]);
    expect(keys.lotes("med-42")).toEqual(["lotes", "med-42"]);
    expect(keys.perfil).toEqual(["perfil"]);
    expect(queryKeys).toBe(keys);
  });

  it("permite invalidação hierárquica por prefixo de medicamentos sem afetar perfil", async () => {
    const client = makeQueryClient();

    client.setQueryData(keys.medicamentos, [{ id: "med-1" }]);
    client.setQueryData(keys.medicamento("med-1"), { id: "med-1", nome: "Losartana" });
    client.setQueryData(keys.perfil, { id: "user-1", nome: "João" });

    await client.invalidateQueries({ queryKey: keys.medicamentos });

    expect(client.getQueryState(keys.medicamentos)?.isInvalidated).toBe(true);
    expect(client.getQueryState(keys.medicamento("med-1"))?.isInvalidated).toBe(true);
    expect(client.getQueryState(keys.perfil)?.isInvalidated).toBe(false);
  });

  it("permite invalidar lote específico ou todos os lotes via hierarquia", async () => {
    const client = makeQueryClient();

    client.setQueryData(keys.lotes("med-1"), [{ id: "lote-1" }]);
    client.setQueryData(keys.lotes("med-2"), [{ id: "lote-2" }]);

    await client.invalidateQueries({ queryKey: keys.lotes("med-1") });

    expect(client.getQueryState(keys.lotes("med-1"))?.isInvalidated).toBe(true);
    expect(client.getQueryState(keys.lotes("med-2"))?.isInvalidated).toBe(false);

    await client.invalidateQueries({ queryKey: keys.lotesAll });

    expect(client.getQueryState(keys.lotes("med-2"))?.isInvalidated).toBe(true);
  });
});
