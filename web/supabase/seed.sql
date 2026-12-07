-- seed.sql
-- Dados de demonstração baseados em vanilla/src/services/seedData.js

do $$
declare
  v_usuario_id uuid;
  v_med_paracetamol_id constant uuid := '11111111-1111-4111-8111-111111111101';
  v_med_losartana_id   constant uuid := '11111111-1111-4111-8111-111111111102';
  v_lote_paracetamol_id constant uuid := '22222222-2222-4222-8222-222222222201';
  v_lote_losartana_id   constant uuid := '22222222-2222-4222-8222-222222222202';
begin
  select id
    into v_usuario_id
    from auth.users
   order by created_at asc
   limit 1;

  if v_usuario_id is null then
    raise exception 'Nenhum usuário encontrado em auth.users. Crie um usuário demo no painel Authentication antes de executar o seed.sql.';
  end if;

  insert into public.medicamentos (
    id,
    usuario_id,
    nome,
    dosagem,
    forma,
    finalidade,
    comprimidos_por_dose,
    doses_por_dia,
    estoque_minimo_dias
  )
  values
    (
      v_med_paracetamol_id,
      v_usuario_id,
      'Paracetamol',
      '500 mg',
      'comprimido',
      'Alívio de dores e febre',
      1,
      2,
      15
    ),
    (
      v_med_losartana_id,
      v_usuario_id,
      'Losartana',
      '50 mg',
      'comprimido',
      'Controle da pressão arterial',
      1,
      1,
      15
    )
  on conflict (id) do nothing;

  insert into public.lotes (
    id,
    medicamento_id,
    validade,
    quantidade,
    preco_pago,
    local_compra,
    em_promocao
  )
  values
    (
      v_lote_paracetamol_id,
      v_med_paracetamol_id,
      (current_date + interval '180 days')::date,
      60,
      0,
      'Farmácia',
      false
    ),
    (
      v_lote_losartana_id,
      v_med_losartana_id,
      (current_date + interval '30 days')::date,
      5,
      0,
      'Farmácia',
      false
    )
  on conflict (id) do nothing;
end
$$;