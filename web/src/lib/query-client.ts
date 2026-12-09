import { QueryClient } from "@tanstack/react-query";

/**
 * Tempo padrão (1 minuto) durante o qual os dados em cache são considerados frescos,
 * evitando requisições duplicadas na troca rápida entre rotas do App Router.
 */
export const QUERY_DEFAULT_STALE_TIME_MS = 60_000;

/**
 * Quantidade padrão de novas tentativas automáticas em caso de falha de rede/serviço.
 */
export const QUERY_DEFAULT_RETRY_COUNT = 1;

/**
 * Fábrica de instâncias do `QueryClient`.
 *
 * Usar uma fábrica (em vez de instância global em escopo de módulo) evita
 * vazamento de cache entre requisições no servidor no Next.js App Router e
 * garante isolamento completo em testes automatizados.
 */
export function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: QUERY_DEFAULT_STALE_TIME_MS,
        retry: QUERY_DEFAULT_RETRY_COUNT,
      },
    },
  });
}
