"use client";

import {
  useMutation,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { keys } from "@/lib/query-keys";
import type { LoteInput } from "@/schemas/lote";
import { criarLote, excluirLote } from "@/services/lotes";

async function invalidarCachesDeLote(
  queryClient: QueryClient,
  medicamentoId: string
) {
  await Promise.all([
    queryClient.invalidateQueries({
      queryKey: keys.medicamento(medicamentoId),
    }),
    queryClient.invalidateQueries({
      queryKey: keys.medicamentos,
    }),
    queryClient.invalidateQueries({
      queryKey: keys.lotes(medicamentoId),
    }),
    queryClient.invalidateQueries({
      queryKey: keys.lotesAll,
    }),
  ]);
}

export function useCriarLote(medicamentoId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dados: LoteInput) =>
      criarLote({
        ...dados,
        medicamento_id: medicamentoId,
      }),
    onSuccess: async () => {
      await invalidarCachesDeLote(queryClient, medicamentoId);
    },
  });
}

export function useExcluirLote(medicamentoId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (loteId: string) => excluirLote(loteId),
    onSuccess: async () => {
      await invalidarCachesDeLote(queryClient, medicamentoId);
    },
  });
}