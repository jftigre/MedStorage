"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { FormField } from "@/components/forms/form-field";
import { FormMessage } from "@/components/forms/form-message";
import { Label } from "@/components/ui/label";
import { useCriarLote } from "@/hooks/queries/use-lotes";
import { loteSchema } from "@/schemas/lote";

export interface LoteFormProps {
  medicamentoId: string;
}

type LoteFormInput = z.input<typeof loteSchema>;
type LoteFormOutput = z.output<typeof loteSchema>;

const valoresIniciais: LoteFormInput = {
  validade: "",
  quantidade: 1,
  preco_pago: 0,
  local_compra: "",
  em_promocao: false,
};

export function LoteForm({ medicamentoId }: LoteFormProps) {
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const criarLoteMutation = useCriarLote(medicamentoId);

  const form = useForm<LoteFormInput, undefined, LoteFormOutput>({
    resolver: zodResolver(loteSchema),
    defaultValues: valoresIniciais,
  });

  const onSubmit = (data: LoteFormOutput) => {
    setSuccessMessage(null);
    form.clearErrors("root");

    criarLoteMutation.mutate(data, {
      onSuccess: () => {
        form.reset(valoresIniciais);
        setSuccessMessage("Lote adicionado com sucesso.");
      },
      onError: (error) => {
        form.setError("root", {
          message:
            error instanceof Error
              ? error.message
              : "Não foi possível adicionar o lote.",
        });
      },
    });
  };

  return (
    <form
      className="space-y-4 rounded-lg border border-teal-100 bg-white p-6 shadow-sm"
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="lote-validade"
          label="Validade"
          type="date"
          error={form.formState.errors.validade?.message}
          {...form.register("validade")}
        />
        <FormField
          id="lote-quantidade"
          label="Quantidade"
          type="number"
          min={1}
          step={1}
          error={form.formState.errors.quantidade?.message}
          {...form.register("quantidade")}
        />
        <FormField
          id="lote-preco"
          label="Preço pago (R$)"
          type="number"
          min={0}
          step="0.01"
          error={form.formState.errors.preco_pago?.message}
          {...form.register("preco_pago")}
        />
        <FormField
          id="lote-local-compra"
          label="Local de compra"
          type="text"
          placeholder="Ex.: Farmácia Popular"
          error={form.formState.errors.local_compra?.message}
          {...form.register("local_compra")}
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          id="lote-em-promocao"
          type="checkbox"
          className="h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-100"
          {...form.register("em_promocao")}
        />
        <Label htmlFor="lote-em-promocao">Comprado em promoção</Label>
      </div>

      <FormMessage
        variant="error"
        message={form.formState.errors.root?.message}
      />
      <FormMessage variant="success" message={successMessage} />

      <button
        type="submit"
        disabled={criarLoteMutation.isPending}
        className="inline-flex min-h-11 items-center justify-center rounded-md bg-teal-700 px-5 py-3 font-semibold text-white transition hover:bg-teal-800 focus:outline-none focus:ring-4 focus:ring-teal-100 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {criarLoteMutation.isPending ? "Salvando..." : "Adicionar lote"}
      </button>
    </form>
  );
}