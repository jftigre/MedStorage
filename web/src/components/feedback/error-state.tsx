import type { ReactNode } from "react";

export interface ErrorStateProps {
  message?: string;
  action?: ReactNode;
}

export function ErrorState({
  message = "Não foi possível carregar os dados. Tente novamente.",
  action,
}: ErrorStateProps) {
  return (
    <section
      role="alert"
      className="rounded-lg border border-danger-100 bg-danger-50 p-6 text-danger-800"
    >
      <p className="font-semibold">{message}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </section>
  );
}
