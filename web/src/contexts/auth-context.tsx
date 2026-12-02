"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import { createClient, hasSupabaseEnv } from "@/lib/supabase/client";
import {
  localStorageAdapter,
  normalizeLegacyData,
} from "@/services/persistence/local-storage";
import { seedLotes, seedMedicamentos } from "@/services/persistence/seed";
import type { Perfil } from "@/types";

export interface AuthUser {
  id: string;
  email: string;
  nome: string;
  telefone?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  hydrated: boolean;
  login: (email: string, senha: string) => boolean;
  register: (data: Perfil & { senha: string }) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function mapSupabaseUser(user: User | null): AuthUser | null {
  if (!user) {
    return null;
  }

  const metadataName =
    typeof user.user_metadata?.nome === "string"
      ? user.user_metadata.nome.trim()
      : "";

  return {
    id: user.id,
    email: user.email ?? "",
    nome: metadataName || user.email || "Usuário",
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    normalizeLegacyData();
    if (localStorageAdapter.getMedicamentos().length === 0) {
      localStorageAdapter.saveMedicamentos(seedMedicamentos);
      localStorageAdapter.saveLotes(seedLotes);
    }

    if (!hasSupabaseEnv()) {
      setLoading(false);
      return;
    }

    const supabase = createClient();
    let active = true;

    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (!active) return;
        setUser(mapSupabaseUser(data.user));
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(mapSupabaseUser(session?.user ?? null));
      setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      hydrated: !loading,
      login: () => false,
      register: () => {
        throw new Error("Use o serviço de autenticação Supabase.");
      },
      logout: () => {
        if (hasSupabaseEnv()) {
          void createClient().auth.signOut();
        }
        setUser(null);
      },
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider");
  }
  return context;
}
