"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { keys } from "@/lib/query-keys";
import type { LoteInput } from "@/schemas/lote";
import { criarLote } from "@/services/lotes";

export function useCriarLote(medicamentoId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dados: LoteInput) =>
      criarLote({
        ...dados,
        medicamento_id: medicamentoId,
      }),
    onSuccess: async () => {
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
    },
  });
}