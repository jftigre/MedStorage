import Link from "next/link";
import type { LucideIcon } from "lucide-react";

export interface AtalhoCardProps {
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

export function AtalhoCard({
  href,
  title,
  description,
  icon: Icon,
}: AtalhoCardProps) {
  return (
    <Link
      href={href}
      className="group rounded-lg border border-teal-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-brand-700 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
    >
      <Icon aria-hidden="true" className="h-8 w-8 text-brand-700" />
      <h3 className="mt-4 font-display text-lg font-bold text-ink transition group-hover:text-brand-800">
        {title}
      </h3>
      <p className="mt-2 text-sm leading-6 text-slate-700">{description}</p>
    </Link>
  );
}
