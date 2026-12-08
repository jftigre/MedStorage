"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { FormField } from "@/components/forms/form-field";
import { FormMessage } from "@/components/forms/form-message";
import {
  useAtualizarMedicamento,
  useCriarMedicamento,
} from "@/hooks/queries/use-medicamentos";
import { medicamentoSchema } from "@/schemas";
import type { Medicamento } from "@/types";
import { calcularConsumoDiario } from "@/utils/calculosEstoque";

type MedicamentoFormProps = {
  existing?: Medicamento;
  onSuccess: () => void;
};

export function MedicamentoForm({
  existing,
  onSuccess,
}: MedicamentoFormProps) {
  const criarMedicamentoMutation = useCriarMedicamento();
  const atualizarMedicamentoMutation = useAtualizarMedicamento(
    existing?.id ?? ""
  );
  const form = useForm<
    z.input<typeof medicamentoSchema>,
    undefined,
    z.output<typeof medicamentoSchema>
  >({
    resolver: zodResolver(medicamentoSchema),
    defaultValues: existing ?? {
      nome: "",
      dosagem: "",
      forma: "comprimido",
      finalidade: "",
      comprimidos_por_dose: 1,
      doses_por_dia: 1,
      estoque_minimo_dias: 15,
    },
  });
  const comprimidosPorDose = form.watch("comprimidos_por_dose");
  const dosesPorDia = form.watch("doses_por_dia");
  const consumo = calcularConsumoDiario({
    comprimidos_por_dose: Number(comprimidosPorDose),
    doses_por_dia: Number(dosesPorDia),
  });
  const isPending =
    form.formState.isSubmitting ||
    criarMedicamentoMutation.isPending ||
    atualizarMedicamentoMutation.isPending;

  const onSubmit = async (data: z.output<typeof medicamentoSchema>) => {
    form.clearErrors("root");

    try {
      if (existing) {
        await atualizarMedicamentoMutation.mutateAsync(data);
      } else {
        await criarMedicamentoMutation.mutateAsync(data);
      }

      onSuccess();
    } catch (error) {
      form.setError("root", {
        message:
          error instanceof Error
            ? error.message
            : "Não foi possível salvar o medicamento.",
      });
    }
  };

  return (
    <form
      className="max-w-2xl space-y-4 rounded-lg bg-white p-6 shadow-sm"
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
    >
      <h1 className="mb-5 text-3xl font-bold">
        {existing ? "Editar medicamento" : "Novo medicamento"}
      </h1>

      <FormField
        id="nome"
        label="Nome"
        autoComplete="off"
        error={form.formState.errors.nome?.message}
        {...form.register("nome")}
      />
      <FormField
        id="dosagem"
        label="Dosagem"
        error={form.formState.errors.dosagem?.message}
        {...form.register("dosagem")}
      />
      <FormField
        id="forma"
        label="Forma farmacêutica"
        error={form.formState.errors.forma?.message}
        {...form.register("forma")}
      />
      <FormField
        id="finalidade"
        label="Finalidade (opcional)"
        error={form.formState.errors.finalidade?.message}
        {...form.register("finalidade")}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <FormField
          id="comprimidos_por_dose"
          label="Comprimidos por dose"
          type="number"
          min={0.01}
          step="any"
          error={form.formState.errors.comprimidos_por_dose?.message}
          {...form.register("comprimidos_por_dose")}
        />
        <FormField
          id="doses_por_dia"
          label="Doses por dia"
          type="number"
          min={1}
          error={form.formState.errors.doses_por_dia?.message}
          {...form.register("doses_por_dia")}
        />
        <FormField
          id="estoque_minimo_dias"
          label="Mínimo (dias)"
          type="number"
          min={1}
          error={form.formState.errors.estoque_minimo_dias?.message}
          {...form.register("estoque_minimo_dias")}
        />
      </div>

      <p className="rounded-md bg-teal-50 p-3 text-sm text-teal-900">
        Consumo diário previsto: <strong>{consumo} unidades</strong>
      </p>
      <FormMessage variant="error" message={form.formState.errors.root?.message} />
      <button
        type="submit"
        disabled={isPending}
        className="rounded-md bg-teal-700 px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isPending ? "Salvando..." : "Salvar medicamento"}
      </button>
    </form>
  );
}
