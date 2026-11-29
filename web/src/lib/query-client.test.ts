import { describe, expect, it } from "vitest";
import {
  makeQueryClient,
  QUERY_DEFAULT_RETRY_COUNT,
  QUERY_DEFAULT_STALE_TIME_MS,
} from "./query-client";

describe("makeQueryClient", () => {
  it("configura staleTime de 60 segundos e retry igual a 1 por padrão", () => {
    const client = makeQueryClient();
    const queryDefaults = client.getDefaultOptions().queries;

    expect(queryDefaults?.staleTime).toBe(60_000);
    expect(queryDefaults?.staleTime).toBe(QUERY_DEFAULT_STALE_TIME_MS);
    expect(queryDefaults?.retry).toBe(1);
    expect(queryDefaults?.retry).toBe(QUERY_DEFAULT_RETRY_COUNT);
  });

  it("cria instâncias independentes sem compartilhamento de cache", () => {
    const firstClient = makeQueryClient();
    const secondClient = makeQueryClient();

    firstClient.setQueryData(["medicamentos"], [{ id: "med-1" }]);

    expect(firstClient).not.toBe(secondClient);
    expect(firstClient.getQueryData(["medicamentos"])).toEqual([{ id: "med-1" }]);
    expect(secondClient.getQueryData(["medicamentos"])).toBeUndefined();
  });

  it("permite limpar todo o cache de dados via clear() (fluxo de logout)", () => {
    const client = makeQueryClient();
    client.setQueryData(["medicamentos"], [{ id: "med-1" }]);
    client.setQueryData(["perfil"], { id: "user-1", nome: "Maria" });

    client.clear();

    expect(client.getQueryData(["medicamentos"])).toBeUndefined();
    expect(client.getQueryData(["perfil"])).toBeUndefined();
  });
});
