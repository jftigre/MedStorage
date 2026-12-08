"use client";
import { useEffect, useState } from "react";
import { medicamentoService } from "@/services/medicamentos";
import {
  diasAte,
  enriquecerMedicamentos,
  lotesVencidosOuAVencer,
} from "@/utils/estoque";
export default function Page() {
  const [, refresh] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => refresh((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const lotes = medicamentoService.lotes();
  const lotesVencendo = lotesVencidosOuAVencer(lotes);
  const medicines = enriquecerMedicamentos(medicamentoService.listar(), lotes);
  const alerts = medicines.flatMap((medicine) => {
    const stock = medicine.estaCritico
      ? [
          {
            text: `${medicine.nome} precisa de reposição (${medicine.diasRestantes} dias restantes).`,
            kind: "Reposição",
          },
        ]
      : [];
    const validity = lotesVencendo
      .filter(
        (lote) => lote.medicamento_id === medicine.id
      )
      .map((lote) => {
        const diasParaVencer = Math.max(0, diasAte(lote.validade));
        return {
          text: `${medicine.nome}: lote vence em ${diasParaVencer} dias.`,
          kind: "Validade",
        };
      });

    return [...stock, ...validity];
  });

  return (
    <>
      <h1 className="text-3xl font-bold">Alertas e notificações</h1>
      <p className="mt-2 text-slate-600">
        Avisos derivados dos seus medicamentos e lotes reais.
      </p>
      <div className="mt-8 space-y-3">
        {alerts.length ? (
          alerts.map((alert, index) => (
            <div
              key={`${alert.text}-${index}`}
              className="rounded-lg border-l-4 border-amber-500 bg-white p-4 shadow-sm"
            >
              <span className="text-xs font-bold uppercase text-amber-800">
                {alert.kind}
              </span>
              <p className="mt-1">{alert.text}</p>
            </div>
          ))
        ) : (
          <div className="rounded-lg bg-white p-8 text-center">
            Nenhum alerta no momento.
          </div>
        )}
      </div>
    </>
  );
}
