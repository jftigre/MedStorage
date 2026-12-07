import { forwardRef, type InputHTMLAttributes } from "react";
import type { FieldError } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: FieldError | string;
  helperText?: string;
}

export const FormField = forwardRef<HTMLInputElement, FormFieldProps>(
  function FormField(
    { id, label, error, helperText, className = "", ...props },
    ref
  ) {
    const errorMessage = typeof error === "string" ? error : error?.message;
    const errorId = `${id}-erro`;
    const helperId = `${id}-ajuda`;
    const showHelperText = Boolean(helperText && !errorMessage);

    const describedBy =
      [showHelperText ? helperId : null, errorMessage ? errorId : null]
        .filter(Boolean)
        .join(" ") || undefined;

    return (
      <div className="space-y-1.5">
        <Label htmlFor={id} className="block">
          {label}
        </Label>
        <Input
          ref={ref}
          id={id}
          aria-invalid={Boolean(errorMessage)}
          aria-describedby={describedBy}
          className={cn(
            "read-only:cursor-not-allowed read-only:bg-slate-100 read-only:text-slate-600",
            errorMessage && "border-danger-700 focus-visible:ring-danger-100",
            className
          )}
          {...props}
        />
        {showHelperText ? (
          <p id={helperId} className="text-xs text-slate-600">
            {helperText}
          </p>
        ) : null}
        {errorMessage ? (
          <p id={errorId} role="alert" className="text-sm font-medium text-danger-800">
            {errorMessage}
          </p>
        ) : null}
      </div>
    );
  }
);
