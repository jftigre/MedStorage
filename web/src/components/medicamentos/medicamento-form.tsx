"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { FormField } from "@/components/forms/form-field";
import { FormMessage } from "@/components/forms/form-message";
import { medicamentoSchema } from "@/schemas";
import { medicamentoService } from "@/services/medicamentos";
import type { Medicamento } from "@/types";

export function MedicamentoForm({ existing }: { existing?: Medicamento }) {
  const router = useRouter();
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
  const [consumo, setConsumo] = useState(1);
  const units = form.watch("comprimidos_por_dose");
  const doses = form.watch("doses_por_dia");

  useEffect(() => {
    setConsumo(Number(units) * Number(doses));
  }, [units, doses]);

  const onSubmit = (data: z.output<typeof medicamentoSchema>) => {
    if (existing) {
      medicamentoService.atualizar(existing.id, data);
    } else {
      medicamentoService.criar(data);
    }
    router.push("/medicamentos");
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
          label="Unidades por dose"
          type="number"
          error={form.formState.errors.comprimidos_por_dose?.message}
          {...form.register("comprimidos_por_dose")}
        />
        <FormField
          id="doses_por_dia"
          label="Doses por dia"
          type="number"
          error={form.formState.errors.doses_por_dia?.message}
          {...form.register("doses_por_dia")}
        />
        <FormField
          id="estoque_minimo_dias"
          label="Mínimo (dias)"
          type="number"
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
        className="rounded-md bg-teal-700 px-5 py-3 font-semibold text-white"
      >
        Salvar medicamento
      </button>
    </form>
  );
}
