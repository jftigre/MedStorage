import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, type, ...props }, ref) {
    return (
      <input
        ref={ref}
        type={type}
        className={cn(
          "flex min-h-11 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-base text-ink shadow-sm outline-none transition-colors placeholder:text-slate-500 focus-visible:border-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100 disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-danger-700 aria-[invalid=true]:focus-visible:ring-danger-100",
          className
        )}
        {...props}
      />
    );
  }
);
