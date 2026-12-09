import type { Database } from "./database";

export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
export type ProfileUpdate = Database["public"]["Tables"]["profiles"]["Update"];

export interface PerfilUsuario {
  id: string;
  email: string;
  nome: string;
  cpf: string;
  telefone: string;
  telefone_cuidador: string;
  foto_base64: string;
  criado_em: string | null;
}

export interface AtualizarPerfilDTO {
  nome: string;
  cpf?: string | null;
  telefone?: string | null;
  telefone_cuidador?: string | null;
  foto_base64?: string | null;
}
