"use client";

import { useRef, useState } from "react";
import { FormMessage } from "@/components/forms/form-message";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { useExcluirMedicamento } from "@/hooks/queries/use-medicamentos";

export interface ConfirmarExclusaoProps {
  medicamentoId: string;
  nome: string;
  onSuccess?: () => void;
}

export function ConfirmarExclusao({
  medicamentoId,
  nome,
  onSuccess,
}: ConfirmarExclusaoProps) {
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const cancelarRef = useRef<HTMLButtonElement>(null);
  const excluirMutation = useExcluirMedicamento();

  const handleOpenChange = (nextOpen: boolean) => {
    if (excluirMutation.isPending) {
      return;
    }

    setOpen(nextOpen);
    if (!nextOpen) {
      setErrorMessage(null);
    }
  };

  const handleConfirm = async () => {
    setErrorMessage(null);

    try {
      await excluirMutation.mutateAsync(medicamentoId);
      setOpen(false);
      onSuccess?.();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Não foi possível excluir o medicamento."
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label={`Excluir ${nome}`}
          className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-danger-700 px-4 py-2 font-semibold text-danger-800 transition hover:bg-danger-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-danger-100"
        >
          Excluir
        </button>
      </DialogTrigger>
      <DialogContent
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          cancelarRef.current?.focus();
        }}
      >
        <DialogHeader>
          <DialogTitle>Excluir medicamento?</DialogTitle>
          <DialogDescription>
            Tem certeza de que deseja excluir {nome}? Os lotes associados também
            serão removidos. Esta ação não pode ser desfeita.
          </DialogDescription>
        </DialogHeader>

        <FormMessage variant="error" message={errorMessage} />

        <DialogFooter>
          <DialogClose asChild>
            <button
              ref={cancelarRef}
              type="button"
              autoFocus
              disabled={excluirMutation.isPending}
              className="inline-flex min-h-11 items-center justify-center rounded-md border border-slate-300 px-4 py-2 font-semibold text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100 disabled:cursor-not-allowed disabled:opacity-70"
            >
              Cancelar
            </button>
          </DialogClose>
          <button
            type="button"
            onClick={() => void handleConfirm()}
            disabled={excluirMutation.isPending}
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-danger-700 px-4 py-2 font-semibold text-white transition hover:bg-danger-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-danger-100 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {excluirMutation.isPending ? "Excluindo..." : "Excluir medicamento"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
