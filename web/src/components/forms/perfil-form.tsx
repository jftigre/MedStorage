"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FormField } from "@/components/forms/form-field";
import { FormMessage } from "@/components/forms/form-message";
import { useAtualizarPerfil, usePerfil } from "@/hooks/queries/use-perfil";
import { perfilSchema } from "@/schemas/perfil";

const MAX_FOTO_BYTES = 1024 * 1024;
const AVATAR_PLACEHOLDER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 96'%3E%3Crect width='96' height='96' rx='48' fill='%23d4efea'/%3E%3Ccircle cx='48' cy='36' r='17' fill='%23087568'/%3E%3Cpath d='M16 88c3-19 15-29 32-29s29 10 32 29' fill='%23087568'/%3E%3C/svg%3E";

const perfilFormSchema = perfilSchema.extend({
  foto: z.string().optional(),
});

type PerfilFormValues = z.infer<typeof perfilFormSchema>;

export function PerfilForm() {
  const { data: perfil, isLoading, isError, error, refetch } = usePerfil();
  const atualizarMutation = useAtualizarPerfil();

  const [fotoBase64, setFotoBase64] = useState<string>("");
  const [leituraFotoPendente, setLeituraFotoPendente] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<PerfilFormValues>({
    resolver: zodResolver(perfilFormSchema),
    defaultValues: {
      nome: "",
      cpf: "",
      telefone: "",
      telefone_cuidador: "",
      foto: "",
    },
  });

  useEffect(() => {
    if (!perfil) return;
    reset({
      nome: perfil.nome,
      cpf: perfil.cpf,
      telefone: perfil.telefone,
      telefone_cuidador: perfil.telefone_cuidador,
      foto: perfil.foto_base64,
    });
    setFotoBase64(perfil.foto_base64);
  }, [perfil, reset]);

  const handleFotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSuccessMessage(null);
    clearErrors("foto");
    clearErrors("root");

    const input = event.target;
    const arquivo = input.files?.[0];
    if (!arquivo) return;

    if (!arquivo.type.startsWith("image/")) {
      input.value = "";
      setError("foto", {
        type: "manual",
        message: "Selecione um arquivo de imagem válido.",
      });
      return;
    }

    if (arquivo.size >= MAX_FOTO_BYTES) {
      input.value = "";
      setError("foto", {
        type: "manual",
        message: "A imagem deve ter menos de 1 MB.",
      });
      return;
    }

    const reader = new FileReader();
    reader.addEventListener("load", () => {
      setLeituraFotoPendente(false);
      if (typeof reader.result !== "string") {
        setError("foto", {
          type: "manual",
          message: "Não foi possível carregar a imagem selecionada.",
        });
        return;
      }
      setFotoBase64(reader.result);
    });
    reader.addEventListener("error", () => {
      setLeituraFotoPendente(false);
      setError("foto", {
        type: "manual",
        message: "Não foi possível ler a imagem selecionada.",
      });
    });

    setLeituraFotoPendente(true);
    reader.readAsDataURL(arquivo);
  };

  const onSubmit = (data: PerfilFormValues) => {
    setSuccessMessage(null);
    clearErrors("root");

    if (leituraFotoPendente) {
      setError("foto", {
        type: "manual",
        message: "Aguarde o carregamento da foto antes de salvar.",
      });
      return;
    }

    atualizarMutation.mutate(
      {
        nome: data.nome,
        cpf: data.cpf ?? "",
        telefone: data.telefone ?? "",
        telefone_cuidador: data.telefone_cuidador ?? "",
        foto_base64: fotoBase64,
      },
      {
        onSuccess: () => {
          setSuccessMessage("Perfil atualizado com sucesso.");
        },
        onError: (mutationError) => {
          setError("root", {
            message:
              mutationError instanceof Error
                ? mutationError.message
                : "Não foi possível atualizar seu perfil.",
          });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div
        role="status"
        className="rounded-lg border border-teal-100 bg-white p-6 text-center text-slate-700 shadow-sm"
      >
        Carregando dados do perfil...
      </div>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="space-y-4 rounded-lg border border-red-200 bg-red-50 p-6 text-red-800"
      >
        <p className="font-medium">
          {error instanceof Error
            ? error.message
            : "Não foi possível carregar os dados do perfil."}
        </p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  return (
    <form className="space-y-5" noValidate onSubmit={handleSubmit(onSubmit)}>
      <div className="flex flex-col items-center gap-4 rounded-md bg-teal-50 p-5 sm:flex-row">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={fotoBase64 || AVATAR_PLACEHOLDER}
          alt="Foto de perfil"
          className="h-24 w-24 shrink-0 rounded-full border-4 border-white object-cover shadow-sm"
        />
        <div className="w-full space-y-1.5">
          <label htmlFor="foto" className="block text-sm font-semibold text-ink">
            Foto de perfil
          </label>
          <input
            id="foto"
            type="file"
            accept="image/*"
            onChange={handleFotoChange}
            aria-invalid={Boolean(errors.foto)}
            aria-describedby={errors.foto ? "foto-erro" : "foto-ajuda"}
            className="block min-h-11 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-ink file:mr-3 file:rounded file:border-0 file:bg-teal-100 file:px-3 file:py-1.5 file:font-semibold file:text-teal-800 focus:outline-none focus:ring-4 focus:ring-teal-100"
          />
          <p id="foto-ajuda" className="text-xs text-slate-600">
            Selecione uma imagem com menos de 1 MB.
          </p>
          {errors.foto?.message ? (
            <p id="foto-erro" role="alert" className="text-sm font-medium text-red-700">
              {errors.foto.message}
            </p>
          ) : null}
        </div>
      </div>

      <FormField
        id="nome"
        label="Nome completo"
        type="text"
        autoComplete="name"
        error={errors.nome}
        {...register("nome")}
      />

      <FormField
        id="email"
        label="E-mail"
        type="email"
        value={perfil?.email ?? ""}
        readOnly
        aria-readonly="true"
        helperText="O e-mail não é editado nesta fase."
      />

      <FormField
        id="cpf"
        label="CPF"
        type="text"
        inputMode="numeric"
        placeholder="000.000.000-00"
        error={errors.cpf}
        {...register("cpf")}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="telefone"
          label="Telefone pessoal"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          placeholder="(00) 00000-0000"
          error={errors.telefone}
          {...register("telefone")}
        />

        <FormField
          id="telefone_cuidador"
          label="Telefone do cuidador"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          placeholder="(00) 00000-0000"
          error={errors.telefone_cuidador}
          {...register("telefone_cuidador")}
        />
      </div>

      <FormMessage variant="error" message={errors.root?.message} />
      <FormMessage variant="success" message={successMessage} />

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={atualizarMutation.isPending || leituraFotoPendente}
          className="inline-flex min-h-12 items-center justify-center rounded-md bg-teal-700 px-6 py-3 font-semibold text-white transition hover:bg-teal-800 focus:outline-none focus:ring-4 focus:ring-teal-200 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {atualizarMutation.isPending ? "Salvando..." : "Salvar alterações"}
        </button>
      </div>
    </form>
  );
}
