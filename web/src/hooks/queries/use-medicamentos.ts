"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { keys } from "@/lib/query-keys";
import {
  atualizarMedicamento,
  buscarMedicamento,
  criarMedicamento,
  excluirMedicamento,
  listarMedicamentos,
} from "@/services/medicamentos";
import { enriquecerMedicamentosComMetricas } from "@/utils/calculosEstoque";
import type { MedicamentoComLotes } from "@/types";
import type { MedicamentoInput } from "@/schemas/medicamento";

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

export function useMedicamento(medicamentoId: string) {
  return useQuery({
    queryKey: keys.medicamento(medicamentoId),
    queryFn: () => buscarMedicamento(medicamentoId),
    enabled: Boolean(medicamentoId),
  });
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

export function useAtualizarMedicamento(medicamentoId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dados: MedicamentoInput) =>
      atualizarMedicamento(medicamentoId, dados),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: keys.medicamentos,
          exact: true,
        }),
        queryClient.invalidateQueries({
          queryKey: keys.medicamento(medicamentoId),
        }),
      ]);
    },
  });
}

export function useExcluirMedicamento() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: excluirMedicamento,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: keys.medicamentos,
        }),
        queryClient.invalidateQueries({
          queryKey: keys.lotesAll,
        }),
      ]);
    },
  });
}
