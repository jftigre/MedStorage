import { Badge } from "@/components/ui/badge";

export type MedicamentoStatus =
  | "estoque-normal"
  | "atencao"
  | "sem-estoque"
  | "lote-vencido";

const statusConfig: Record<
  MedicamentoStatus,
  { label: string; variant: "success" | "warning" | "destructive" }
> = {
  "estoque-normal": {
    label: "Estoque normal",
    variant: "success",
  },
  atencao: {
    label: "Atenção",
    variant: "warning",
  },
  "sem-estoque": {
    label: "Sem estoque",
    variant: "destructive",
  },
  "lote-vencido": {
    label: "Lote vencido",
    variant: "destructive",
  },
};

export interface StatusBadgeProps {
  status: MedicamentoStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];

  return <Badge variant={config.variant}>{config.label}</Badge>;
}
