import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const variants = {
  default: "bg-brand text-white hover:bg-brand-800",
  destructive: "bg-danger text-white hover:bg-danger-800",
  outline: "border border-brand-700 bg-white text-brand-800 hover:bg-brand-50",
  secondary: "bg-slate-100 text-slate-900 hover:bg-slate-200",
  ghost: "text-slate-700 hover:bg-brand-50 hover:text-brand-800",
  link: "text-brand-800 underline-offset-4 hover:underline",
} as const;

const sizes = {
  default: "min-h-10 px-4 py-2",
  sm: "min-h-9 rounded-md px-3 text-sm",
  lg: "min-h-11 rounded-md px-6",
  icon: "h-10 w-10",
} as const;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { className, variant = "default", size = "default", type = "button", ...props },
    ref
  ) {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-md text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100 disabled:pointer-events-none disabled:opacity-50",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
