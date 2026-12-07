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
          ? "rounded-md border border-danger-100 bg-danger-50 px-4 py-3 text-sm font-medium text-danger-800"
          : "rounded-md border border-ok-100 bg-ok-50 px-4 py-3 text-sm font-medium text-ok-800"
      }
    >
      {message}
    </p>
  );
}
