import type { LucideIcon } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export interface CardIndicadorProps {
  titulo: string;
  valor: number | string;
  icone: LucideIcon;
}

export function CardIndicador({
  titulo,
  valor,
  icone: Icon,
}: CardIndicadorProps) {
  return (
    <Card className="h-full">
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-sm font-semibold text-slate-700">
          {titulo}
        </CardTitle>
        <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-brand-700" />
      </CardHeader>
      <CardContent>
        <p className="font-display text-3xl font-bold text-ink">{valor}</p>
      </CardContent>
    </Card>
  );
}
