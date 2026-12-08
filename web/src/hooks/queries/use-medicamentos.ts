"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { keys } from "@/lib/query-keys";
import {
  criarMedicamento,
  listarMedicamentos,
} from "@/services/medicamentos";
import { enriquecerMedicamentosComMetricas } from "@/utils/calculosEstoque";
import type { MedicamentoComLotes } from "@/types";

export function selecionarMedicamentosComMetricas(
  medicamentos: readonly MedicamentoComLotes[],
  hoje: Date = new Date()
) {
  const lotes = medicamentos.flatMap((medicamento) => medicamento.lotes);

  return enriquecerMedicamentosComMetricas(medicamentos, lotes, hoje);
}

export function useMedicamentos() {
  return useQuery({
    queryKey: keys.medicamentos,
    queryFn: listarMedicamentos,
    select: selecionarMedicamentosComMetricas,
  });
}

export function useMedicamentosQuery() {
  return useMedicamentos();
}

export function useCriarMedicamento() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: criarMedicamento,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: keys.medicamentos,
      });
    },
  });
}
