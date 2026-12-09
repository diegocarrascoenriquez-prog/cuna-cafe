-- ================================================================
-- CUNA CAFÉ — 01: perfiles (roles) e inventario de ingredientes
-- Pegar en: Supabase → SQL Editor → New query → Run
-- Se puede correr más de una vez sin romper nada.
-- ================================================================


-- ================================================================
-- TABLA: profiles (un perfil por cada usuario de Supabase Auth)
-- ================================================================
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  nombre      text not null,
  rol         text not null default 'cajero' check (rol in ('duena', 'cajero')),
  activo      boolean not null default true,
  created_at  timestamptz not null default now()
);

-- Crea el perfil automáticamente cuando se agrega un usuario en Authentication
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, nombre)
  values (new.id, coalesce(new.raw_user_meta_data->>'nombre', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ¿El usuario actual es la dueña? (security definer evita bucles con RLS)
create or replace function public.es_duena()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and rol = 'duena' and activo
  );
$$;

alter table public.profiles enable row level security;

drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles
  for select to authenticated using (true);

drop policy if exists "profiles_update_duena" on public.profiles;
create policy "profiles_update_duena" on public.profiles
  for update to authenticated using (public.es_duena()) with check (public.es_duena());

grant select, update on public.profiles to authenticated;
revoke execute on function public.es_duena() from public, anon;
grant execute on function public.es_duena() to authenticated;


-- ================================================================
-- TABLA: ingredientes (inventario / stock)
-- ================================================================
create table if not exists public.ingredientes (
  id            uuid primary key default gen_random_uuid(),
  nombre        text not null unique,
  unidad        text not null check (unidad in ('g', 'kg', 'ml', 'l', 'unidad')),
  stock         numeric(12, 2) not null default 0,
  stock_minimo  numeric(12, 2) not null default 0 check (stock_minimo >= 0),
  activo        boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

alter table public.ingredientes enable row level security;

-- Todo el personal puede ver, agregar y editar; solo la dueña puede eliminar
drop policy if exists "ingredientes_select" on public.ingredientes;
create policy "ingredientes_select" on public.ingredientes
  for select to authenticated using (true);

drop policy if exists "ingredientes_insert" on public.ingredientes;
create policy "ingredientes_insert" on public.ingredientes
  for insert to authenticated with check (true);

drop policy if exists "ingredientes_update" on public.ingredientes;
create policy "ingredientes_update" on public.ingredientes
  for update to authenticated using (true) with check (true);

drop policy if exists "ingredientes_delete" on public.ingredientes;
create policy "ingredientes_delete" on public.ingredientes
  for delete to authenticated using (public.es_duena());

grant select, insert, update, delete on public.ingredientes to authenticated;


-- ================================================================
-- FUNCIÓN: ajustar_stock (suma o resta de forma segura)
-- p_cantidad positiva = entrada, negativa = salida
-- ================================================================
create or replace function public.ajustar_stock(p_ingrediente_id uuid, p_cantidad numeric)
returns numeric
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_nuevo numeric;
begin
  update public.ingredientes
     set stock = stock + p_cantidad,
         updated_at = now()
   where id = p_ingrediente_id
  returning stock into v_nuevo;

  if v_nuevo is null then
    raise exception 'Ingrediente no encontrado';
  end if;

  if v_nuevo < 0 then
    raise exception 'Stock insuficiente';
  end if;

  return v_nuevo;
end;
$$;

revoke execute on function public.ajustar_stock(uuid, numeric) from public, anon;
grant execute on function public.ajustar_stock(uuid, numeric) to authenticated;


-- ================================================================
-- DESPUÉS de crear el usuario de Machi en Authentication → Users,
-- correr esto (cambiando el correo) para darle el rol de dueña:
-- ================================================================
-- update public.profiles
--    set rol = 'duena', nombre = 'Machi'
--  where id = (select id from auth.users where email = 'CORREO_DE_MACHI@gmail.com');
