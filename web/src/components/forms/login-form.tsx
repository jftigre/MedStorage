"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormField } from "@/components/forms/form-field";
import { FormMessage } from "@/components/forms/form-message";
import { keys } from "@/lib/query-keys";
import { loginSchema, type LoginInput } from "@/schemas/auth";
import { mapAuthErrorMessage, signIn } from "@/services/auth";

export function LoginForm() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      senha: "",
    },
  });

  const loginMutation = useMutation({
    mutationFn: signIn,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: keys.perfil });
      router.replace("/dashboard");
      router.refresh();
    },
    onError: (error) => {
      const rawMessage =
        error instanceof Error ? error.message : "Não foi possível entrar.";
      setError("root", { message: mapAuthErrorMessage(rawMessage) });
    },
  });

  const onSubmit = (data: LoginInput) => {
    loginMutation.mutate({
      email: data.email,
      senha: data.senha,
    });
  };

  return (
    <form className="space-y-4" noValidate onSubmit={handleSubmit(onSubmit)}>
      <FormField
        id="email"
        label="E-mail"
        type="email"
        autoComplete="email"
        inputMode="email"
        placeholder="voce@exemplo.com"
        error={errors.email}
        {...register("email")}
      />

      <FormField
        id="senha"
        label="Senha"
        type="password"
        autoComplete="current-password"
        placeholder="Digite sua senha"
        error={errors.senha}
        {...register("senha")}
      />

      <FormMessage variant="error" message={errors.root?.message} />

      <button
        type="submit"
        disabled={loginMutation.isPending}
        className="flex min-h-12 w-full items-center justify-center rounded-md bg-teal-700 px-5 py-3 font-semibold text-white transition hover:bg-teal-800 focus:outline-none focus:ring-4 focus:ring-teal-200 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {loginMutation.isPending ? "Entrando..." : "Entrar"}
      </button>

      <p className="text-center text-sm text-slate-700">
        Ainda não tem conta?{" "}
        <Link
          href="/cadastro"
          className="font-semibold text-teal-800 underline underline-offset-4 hover:text-teal-900"
        >
          Cadastre-se
        </Link>
      </p>
    </form>
  );
}
