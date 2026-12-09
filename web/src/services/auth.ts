import type { AuthChangeEvent, Session, User } from "@supabase/supabase-js";
import { createClient, hasSupabaseEnv } from "@/lib/supabase/client";

export type AuthStateChangeCallback = (
  event: AuthChangeEvent,
  session: Session | null
) => void;

export interface SignUpPayload {
  nome: string;
  email: string;
  senha: string;
}

export interface SignInPayload {
  email: string;
  senha: string;
}

export function mapAuthErrorMessage(message: string): string {
  const normalized = message.toLowerCase();

  if (
    normalized.includes("user already registered") ||
    normalized.includes("already been registered")
  ) {
    return "E-mail já cadastrado.";
  }

  if (normalized.includes("invalid login credentials")) {
    return "E-mail ou senha inválidos.";
  }

  if (normalized.includes("email not confirmed")) {
    return "Confirme seu e-mail antes de entrar.";
  }

  if (normalized.includes("password should be at least")) {
    return "A senha deve ter no mínimo 6 caracteres.";
  }

  return message || "Não foi possível concluir a autenticação.";
}

export async function signUp({ nome, email, senha }: SignUpPayload) {
  const supabase = createClient();

  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password: senha,
    options: {
      data: {
        nome: nome.trim(),
      },
    },
  });

  if (error) {
    throw new Error(mapAuthErrorMessage(error.message));
  }

  if (
    !data.user ||
    (Array.isArray(data.user.identities) && data.user.identities.length === 0)
  ) {
    throw new Error("E-mail já cadastrado.");
  }

  return data;
}

export async function signIn({ email, senha }: SignInPayload) {
  const supabase = createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password: senha,
  });

  if (error) {
    throw new Error(mapAuthErrorMessage(error.message));
  }

  return data;
}

export async function signOut(): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error(mapAuthErrorMessage(error.message));
  }
}

export async function getCurrentUser(): Promise<User | null> {
  if (!hasSupabaseEnv()) {
    return null;
  }

  const supabase = createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    return null;
  }

  return data.user ?? null;
}

export function onAuthStateChange(
  callback: AuthStateChangeCallback
): () => void {
  if (!hasSupabaseEnv()) {
    return () => {};
  }

  const supabase = createClient();
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange(callback);

  return () => {
    subscription.unsubscribe();
  };
}
