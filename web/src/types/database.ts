export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          nome: string;
          cpf: string | null;
          telefone: string | null;
          telefone_cuidador: string | null;
          foto_base64: string | null;
          criado_em: string | null;
        };
        Insert: {
          id: string;
          nome: string;
          cpf?: string | null;
          telefone?: string | null;
          telefone_cuidador?: string | null;
          foto_base64?: string | null;
          criado_em?: string | null;
        };
        Update: {
          id?: string;
          nome?: string;
          cpf?: string | null;
          telefone?: string | null;
          telefone_cuidador?: string | null;
          foto_base64?: string | null;
          criado_em?: string | null;
        };
        Relationships: [];
      };
      medicamentos: {
        Row: {
          id: string;
          usuario_id: string;
          nome: string;
          dosagem: string;
          forma: string;
          finalidade: string | null;
          comprimidos_por_dose: number;
          doses_por_dia: number;
          estoque_minimo_dias: number;
          criado_em: string | null;
        };
        Insert: {
          id?: string;
          usuario_id: string;
          nome: string;
          dosagem: string;
          forma: string;
          finalidade?: string | null;
          comprimidos_por_dose: number;
          doses_por_dia: number;
          estoque_minimo_dias: number;
          criado_em?: string | null;
        };
        Update: {
          id?: string;
          usuario_id?: string;
          nome?: string;
          dosagem?: string;
          forma?: string;
          finalidade?: string | null;
          comprimidos_por_dose?: number;
          doses_por_dia?: number;
          estoque_minimo_dias?: number;
          criado_em?: string | null;
        };
        Relationships: [];
      };
      lotes: {
        Row: {
          id: string;
          medicamento_id: string;
          validade: string;
          quantidade: number;
          preco_pago: number;
          local_compra: string | null;
          em_promocao: boolean;
          criado_em: string | null;
        };
        Insert: {
          id?: string;
          medicamento_id: string;
          validade: string;
          quantidade: number;
          preco_pago: number;
          local_compra?: string | null;
          em_promocao?: boolean;
          criado_em?: string | null;
        };
        Update: {
          id?: string;
          medicamento_id?: string;
          validade?: string;
          quantidade?: number;
          preco_pago?: number;
          local_compra?: string | null;
          em_promocao?: boolean;
          criado_em?: string | null;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
