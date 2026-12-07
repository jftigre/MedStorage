import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const variants = {
  default: "border-transparent bg-brand-100 text-brand-900",
  secondary: "border-transparent bg-slate-100 text-slate-800",
  success: "border-transparent bg-ok-100 text-ok-800",
  warning: "border-transparent bg-warn-100 text-warn-800",
  destructive: "border-transparent bg-danger-100 text-danger-800",
  outline: "border-slate-300 text-slate-700",
} as const;

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: keyof typeof variants;
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
