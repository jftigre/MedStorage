"use client";

import { QueryClientContext } from "@tanstack/react-query";
import type { User } from "@supabase/supabase-js";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getCurrentUser, onAuthStateChange } from "@/services/auth";

export interface AuthUserMetadata {
  readonly nome?: string;
}

export interface AuthUser {
  readonly id: string;
  readonly email: string;
  readonly nome: string;
  readonly user_metadata: AuthUserMetadata;
}

export interface AuthContextValue {
  readonly user: AuthUser | null;
  readonly loading: boolean;
  readonly hydrated: boolean;
}

export interface AuthProviderProps {
  readonly children: ReactNode;
}

export interface SyncAuthSessionHandlers {
  readonly onUserResolved: (user: AuthUser | null) => void;
  readonly onSignedOut?: () => void;
}

export const USE_AUTH_OUTSIDE_PROVIDER_ERROR =
  "useAuth deve ser usado dentro de AuthProvider";

export const AuthContext = createContext<AuthContextValue | null>(null);

export function mapSupabaseUser(user: User | null): AuthUser | null {
  if (!user) {
    return null;
  }

  const metadataName =
    typeof user.user_metadata?.nome === "string"
      ? user.user_metadata.nome.trim()
      : "";
  const safeEmail = user.email?.trim() ?? "";

  return {
    id: user.id,
    email: safeEmail,
    nome: metadataName || safeEmail || "Usuário",
    user_metadata: metadataName ? { nome: metadataName } : {},
  };
}

export function syncAuthSession({
  onUserResolved,
  onSignedOut,
}: SyncAuthSessionHandlers): () => void {
  let active = true;
  let handledByAuthEvent = false;

  getCurrentUser()
    .then((supabaseUser) => {
      if (!active || handledByAuthEvent) return;
      onUserResolved(mapSupabaseUser(supabaseUser));
    })
    .catch(() => {
      if (!active || handledByAuthEvent) return;
      onUserResolved(null);
    });

  const unsubscribe = onAuthStateChange((event, session) => {
    if (!active) return;

    if (event !== "INITIAL_SESSION") {
      handledByAuthEvent = true;
    }

    if (event === "SIGNED_OUT") {
      onSignedOut?.();
    }

    onUserResolved(mapSupabaseUser(session?.user ?? null));
  });

  return () => {
    active = false;
    unsubscribe();
  };
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const queryClient = useContext(QueryClientContext);

  useEffect(() => {
    return syncAuthSession({
      onUserResolved: (nextUser) => {
        setUser(nextUser);
        setLoading(false);
      },
      onSignedOut: () => {
        queryClient?.clear();
      },
    });
  }, [queryClient]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      hydrated: !loading,
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error(USE_AUTH_OUTSIDE_PROVIDER_ERROR);
  }
  return context;
}
