-- 0001_schema.sql
-- Estrutura inicial das tabelas do MedStorage (Fase 1.2)

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null,
  cpf text,
  telefone text,
  telefone_cuidador text,
  foto_base64 text,
  criado_em timestamptz not null default now()
);

create table if not exists public.medicamentos (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references auth.users (id) on delete cascade,
  nome text not null,
  dosagem text not null,
  forma text not null,
  finalidade text,
  comprimidos_por_dose numeric not null check (comprimidos_por_dose > 0),
  doses_por_dia integer not null check (doses_por_dia > 0),
  estoque_minimo_dias integer not null check (estoque_minimo_dias > 0),
  criado_em timestamptz not null default now()
);

create table if not exists public.lotes (
  id uuid primary key default gen_random_uuid(),
  medicamento_id uuid not null references public.medicamentos (id) on delete cascade,
  validade date not null,
  quantidade integer not null check (quantidade > 0),
  preco_pago numeric not null default 0 check (preco_pago >= 0),
  local_compra text,
  em_promocao boolean not null default false,
  criado_em timestamptz not null default now()
);

create index if not exists idx_medicamentos_usuario_id
  on public.medicamentos (usuario_id);

create index if not exists idx_lotes_medicamento_id
  on public.lotes (medicamento_id);