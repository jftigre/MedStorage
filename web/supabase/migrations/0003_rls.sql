
grant usage on schema public to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.medicamentos to authenticated;
grant select, insert, update, delete on public.lotes to authenticated;

-- Ativa RLS nas 3 tabelas
alter table public.profiles enable row level security;
alter table public.medicamentos enable row level security;
alter table public.lotes enable row level security;

-- Políticas de profiles para apenas o próprio perfil
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles
  for select
  using (id = (select auth.uid()));

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles
  for update
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Políticas de medicamentos apenas para o próprio dono
drop policy if exists "medicamentos_all_own" on public.medicamentos;
create policy "medicamentos_all_own"
  on public.medicamentos
  for all
  using (usuario_id = (select auth.uid()))
  with check (usuario_id = (select auth.uid()));

-- Políticas de lotes apenas se o medicamento pertencer ao usuário
drop policy if exists "lotes_all_own" on public.lotes;
create policy "lotes_all_own"
  on public.lotes
  for all
  using (
    exists (
      select 1
        from public.medicamentos m
       where m.id = lotes.medicamento_id
         and m.usuario_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
        from public.medicamentos m
       where m.id = lotes.medicamento_id
         and m.usuario_id = (select auth.uid())
    )
  );