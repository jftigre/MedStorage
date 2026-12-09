export * from "./database";
export * from "./lote";
export * from "./medicamento";
export * from "./perfil";

export interface Perfil {
  id: string;
  nome: string;
  cpf?: string;
  email: string;
  telefone?: string;
  telefoneCuidador?: string;
  fotoBase64?: string;
}