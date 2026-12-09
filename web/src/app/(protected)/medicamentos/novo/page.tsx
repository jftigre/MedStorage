"use client";

import { useRouter } from "next/navigation";
import { MedicamentoForm } from "@/components/medicamentos/medicamento-form";

export default function Page() {
  const router = useRouter();

  return (
    <MedicamentoForm onSuccess={() => router.push("/medicamentos")} />
  );
}
