import { forwardRef, type InputHTMLAttributes } from "react";
import type { FieldError } from "react-hook-form";

export interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: FieldError | string;
  helperText?: string;
}

export const FormField = forwardRef<HTMLInputElement, FormFieldProps>(
  function FormField({ id, label, error, helperText, className = "", ...props }, ref) {
    const errorMessage = typeof error === "string" ? error : error?.message;
    const errorId = `${id}-erro`;
    const helperId = `${id}-ajuda`;

    const describedBy =
      [helperText ? helperId : null, errorMessage ? errorId : null]
        .filter(Boolean)
        .join(" ") || undefined;

    return (
      <div className="space-y-1.5">
        <label htmlFor={id} className="block text-sm font-semibold text-ink">
          {label}
        </label>
        <input
          ref={ref}
          id={id}
          aria-invalid={Boolean(errorMessage)}
          aria-describedby={describedBy}
          className={`min-h-11 w-full rounded-md border px-3 py-2.5 text-base text-ink outline-none transition placeholder:text-slate-500 focus:border-teal-700 focus:ring-4 focus:ring-teal-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-600 read-only:cursor-not-allowed read-only:bg-slate-100 read-only:text-slate-600 ${
            errorMessage ? "border-red-600 focus:border-red-700 focus:ring-red-100" : "border-slate-300 bg-white"
          } ${className}`}
          {...props}
        />
        {helperText && !errorMessage ? (
          <p id={helperId} className="text-xs text-slate-600">
            {helperText}
          </p>
        ) : null}
        {errorMessage ? (
          <p id={errorId} role="alert" className="text-sm font-medium text-red-700">
            {errorMessage}
          </p>
        ) : null}
      </div>
    );
  }
);
