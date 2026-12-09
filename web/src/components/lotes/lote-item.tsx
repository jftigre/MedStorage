"use client";

import { Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { FormMessage } from "@/components/forms/form-message";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useExcluirLote } from "@/hooks/queries/use-lotes";
import type { Lote } from "@/types";

export interface LoteItemProps {
  lote: Lote;
}

function formatarValidade(validade: string): string {
  const data = new Date(`${validade}T00:00:00`);
  if (!Number.isFinite(data.getTime())) {
    return validade;
  }

  return data.toLocaleDateString("pt-BR");
}

function formatarPreco(preco: number): string {
  return preco.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function LoteItem({ lote }: LoteItemProps) {
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const cancelarRef = useRef<HTMLButtonElement>(null);
  const excluirMutation = useExcluirLote(lote.medicamento_id);

  const validadeFormatada = formatarValidade(lote.validade);
  const precoFormatado = formatarPreco(lote.preco_pago);
  const localCompra = lote.local_compra.trim() || "Não informado";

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
      await excluirMutation.mutateAsync(lote.id);
      setOpen(false);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Não foi possível excluir o lote."
      );
    }
  };

  return (
    <li className="flex flex-col justify-between gap-4 rounded-lg border border-teal-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-semibold text-ink">
            Validade: <time dateTime={lote.validade}>{validadeFormatada}</time>
          </p>
          {lote.em_promocao ? <Badge variant="success">Promoção</Badge> : null}
        </div>
        <dl className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
          <div>
            <dt className="inline">Quantidade: </dt>
            <dd className="inline font-medium text-slate-800">
              {lote.quantidade}{" "}
              {lote.quantidade === 1 ? "unidade" : "unidades"}
            </dd>
          </div>
          <div>
            <dt className="inline">Preço pago: </dt>
            <dd className="inline font-medium text-slate-800">
              {precoFormatado}
            </dd>
          </div>
          <div>
            <dt className="inline">Local: </dt>
            <dd className="inline font-medium text-slate-800">{localCompra}</dd>
          </div>
        </dl>
      </div>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>
          <button
            type="button"
            aria-label={`Excluir lote com validade ${validadeFormatada}`}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-danger-700 px-4 py-2 text-sm font-semibold text-danger-800 transition hover:bg-danger-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-danger-100"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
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
            <DialogTitle>Excluir lote?</DialogTitle>
            <DialogDescription>
              Tem certeza de que deseja excluir o lote com validade{" "}
              {validadeFormatada} ({lote.quantidade}{" "}
              {lote.quantidade === 1 ? "unidade" : "unidades"})? Esta ação não
              pode ser desfeita.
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
              {excluirMutation.isPending ? "Excluindo..." : "Excluir lote"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </li>
  );
}
