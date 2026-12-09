"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { keys } from "@/lib/query-keys";
import { atualizarPerfil, buscarPerfil } from "@/services/perfil";
import type { AtualizarPerfilDTO } from "@/types/perfil";

export function usePerfil(enabled = true) {
  return useQuery({
    queryKey: keys.perfil,
    queryFn: buscarPerfil,
    enabled,
  });
}

export function useAtualizarPerfil() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AtualizarPerfilDTO) => atualizarPerfil(payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(keys.perfil, updated);
      void queryClient.invalidateQueries({ queryKey: keys.perfil });
    },
  });
}
