export interface FormMessageProps {
  variant: "success" | "error";
  message?: string | null;
}

export function FormMessage({ variant, message }: FormMessageProps) {
  if (!message) {
    return null;
  }

  const isError = variant === "error";

  return (
    <p
      role={isError ? "alert" : "status"}
      aria-live={isError ? "assertive" : "polite"}
      className={
        isError
          ? "rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
          : "rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
      }
    >
      {message}
    </p>
  );
}
