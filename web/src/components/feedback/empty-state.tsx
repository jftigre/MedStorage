import type { ReactNode } from "react";

export interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
  titleAs?: "h2" | "h3" | "h4";
}

export function EmptyState({
  title,
  description,
  action,
  titleAs: Title = "h2",
}: EmptyStateProps) {
  return (
    <section className="rounded-lg border border-dashed border-teal-200 bg-white p-8 text-center">
      <Title className="font-display text-lg font-bold text-ink">{title}</Title>
      {description ? (
        <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </section>
  );
}
