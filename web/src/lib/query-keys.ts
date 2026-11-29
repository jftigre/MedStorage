/**
 * Fábrica centralizada de Query Keys do TanStack Query (padrão Query Key Factory).
 *
 * Estrutura hierárquica planejada para invalidação previsível:
 * - `keys.medicamentos` (`["medicamentos"]`) invalida tanto a listagem geral quanto
 *   qualquer detalhe individual `keys.medicamento(id)` (`["medicamentos", id]`).
 * - `keys.lotesAll` (`["lotes"]`) permite invalidar todos os caches de lotes de uma
 *   vez (ex.: dashboard/alertas), enquanto `keys.lotes(medId)` (`["lotes", medId]`)
 *   isola o cache dos lotes vinculados a um medicamento específico.
 * - `keys.perfil` (`["perfil"]`) armazena o perfil do usuário autenticado.
 */
export const keys = {
  medicamentos: ["medicamentos"] as const,
  medicamento: (id: string) => ["medicamentos", id] as const,
  lotesAll: ["lotes"] as const,
  lotes: (medId: string) => ["lotes", medId] as const,
  perfil: ["perfil"] as const,
} as const;

/**
 * Alias compatível com a nomenclatura `queryKeys` documentada nas diretrizes do projeto.
 */
export const queryKeys = keys;

export type MedicamentosQueryKey = typeof keys.medicamentos;
export type MedicamentoDetailQueryKey = ReturnType<typeof keys.medicamento>;
export type LotesAllQueryKey = typeof keys.lotesAll;
export type LotesByMedicamentoQueryKey = ReturnType<typeof keys.lotes>;
export type PerfilQueryKey = typeof keys.perfil;
