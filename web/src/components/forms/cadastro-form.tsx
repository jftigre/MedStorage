"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormField } from "@/components/forms/form-field";
import { FormMessage } from "@/components/forms/form-message";
import { keys } from "@/lib/query-keys";
import { cadastroSchema, type CadastroInput } from "@/schemas/auth";
import { mapAuthErrorMessage, signUp } from "@/services/auth";

export function CadastroForm() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CadastroInput>({
    resolver: zodResolver(cadastroSchema),
    defaultValues: {
      nome: "",
      email: "",
      senha: "",
      confirmarSenha: "",
    },
  });

  const cadastroMutation = useMutation({
    mutationFn: signUp,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: keys.perfil });
      router.replace("/dashboard");
      router.refresh();
    },
    onError: (error) => {
      const rawMessage =
        error instanceof Error
          ? error.message
          : "Não foi possível criar sua conta.";
      setError("root", { message: mapAuthErrorMessage(rawMessage) });
    },
  });

  const onSubmit = (data: CadastroInput) => {
    cadastroMutation.mutate({
      nome: data.nome,
      email: data.email,
      senha: data.senha,
    });
  };

  return (
    <form className="space-y-4" noValidate onSubmit={handleSubmit(onSubmit)}>
      <FormField
        id="nome"
        label="Nome completo"
        type="text"
        autoComplete="name"
        placeholder="Digite seu nome completo"
        error={errors.nome}
        {...register("nome")}
      />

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
        autoComplete="new-password"
        placeholder="Mínimo de 6 caracteres"
        error={errors.senha}
        {...register("senha")}
      />

      <FormField
        id="confirmarSenha"
        label="Confirmar senha"
        type="password"
        autoComplete="new-password"
        placeholder="Repita sua senha"
        error={errors.confirmarSenha}
        {...register("confirmarSenha")}
      />

      <FormMessage variant="error" message={errors.root?.message} />

      <button
        type="submit"
        disabled={cadastroMutation.isPending}
        className="flex min-h-12 w-full items-center justify-center rounded-md bg-teal-700 px-5 py-3 font-semibold text-white transition hover:bg-teal-800 focus:outline-none focus:ring-4 focus:ring-teal-200 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {cadastroMutation.isPending ? "Criando conta..." : "Criar conta"}
      </button>

      <p className="text-center text-sm text-slate-700">
        Já possui conta?{" "}
        <Link
          href="/login"
          className="font-semibold text-teal-800 underline underline-offset-4 hover:text-teal-900"
        >
          Entrar
        </Link>
      </p>
    </form>
  );
}
