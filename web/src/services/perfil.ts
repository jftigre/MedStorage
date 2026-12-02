import { createClient } from "@/lib/supabase/client";
import type { AtualizarPerfilDTO, PerfilUsuario } from "@/types/perfil";

export async function buscarPerfil(): Promise<PerfilUsuario> {
  const supabase = createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new Error("Usuário não autenticado.");
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      const metadataName =
        typeof user.user_metadata?.nome === "string"
          ? user.user_metadata.nome.trim()
          : "";

      return {
        id: user.id,
        email: user.email ?? "",
        nome: metadataName || user.email || "",
        cpf: "",
        telefone: "",
        telefone_cuidador: "",
        foto_base64: "",
        criado_em: null,
      };
    }

    throw new Error("Não foi possível carregar os dados do perfil.");
  }

  return {
    id: data.id,
    email: user.email ?? "",
    nome: data.nome ?? "",
    cpf: data.cpf ?? "",
    telefone: data.telefone ?? "",
    telefone_cuidador: data.telefone_cuidador ?? "",
    foto_base64: data.foto_base64 ?? "",
    criado_em: data.criado_em ?? null,
  };
}

export async function atualizarPerfil(
  payload: AtualizarPerfilDTO
): Promise<PerfilUsuario> {
  const supabase = createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new Error("Usuário não autenticado.");
  }

  const nome = payload.nome.trim();
  const cpf = payload.cpf?.trim() || null;
  const telefone = payload.telefone?.trim() || null;
  const telefone_cuidador = payload.telefone_cuidador?.trim() || null;
  const foto_base64 = payload.foto_base64 || null;

  const { data, error } = await supabase
    .from("profiles")
    .update({
      nome,
      cpf,
      telefone,
      telefone_cuidador,
      foto_base64,
    })
    .eq("id", user.id)
    .select("*")
    .single();

  if (error) {
    throw new Error("Não foi possível atualizar seu perfil.");
  }

  await supabase.auth.updateUser({
    data: { nome },
  });

  return {
    id: data.id,
    email: user.email ?? "",
    nome: data.nome ?? nome,
    cpf: data.cpf ?? "",
    telefone: data.telefone ?? "",
    telefone_cuidador: data.telefone_cuidador ?? "",
    foto_base64: data.foto_base64 ?? "",
    criado_em: data.criado_em ?? null,
  };
}
