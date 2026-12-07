"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { medicamentoService } from "@/services/medicamentos";

export { keys, queryKeys } from "@/lib/query-keys";

export function useMedicamentos() {
  return useQuery({
    queryKey: queryKeys.medicamentos,
    queryFn: medicamentoService.listar,
  });
}

export function useMedicamentosQuery() {
  return useMedicamentos();
}
