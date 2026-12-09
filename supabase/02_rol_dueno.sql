-- ================================================================
-- CUNA CAFÉ — 02: cambia el rol 'duena' por 'dueno'
-- Pegar en: Supabase → SQL Editor → New query → Run
-- Se puede correr más de una vez sin romper nada.
-- ================================================================

-- 1. Permitir el nuevo valor y pasar los usuarios existentes
alter table public.profiles drop constraint if exists profiles_rol_check;
update public.profiles set rol = 'dueno' where rol = 'duena';
alter table public.profiles alter column rol set default 'cajero';
alter table public.profiles
  add constraint profiles_rol_check check (rol in ('dueno', 'cajero'));

-- 2. Nueva función para saber si el usuario actual es dueño/a
create or replace function public.es_dueno()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and rol = 'dueno' and activo
  );
$$;

revoke execute on function public.es_dueno() from public, anon;
grant execute on function public.es_dueno() to authenticated;

-- 3. Rehacer las políticas que usaban la función vieja
drop policy if exists "profiles_update_duena" on public.profiles;
drop policy if exists "profiles_update_dueno" on public.profiles;
create policy "profiles_update_dueno" on public.profiles
  for update to authenticated using (public.es_dueno()) with check (public.es_dueno());

drop policy if exists "ingredientes_delete" on public.ingredientes;
create policy "ingredientes_delete" on public.ingredientes
  for delete to authenticated using (public.es_dueno());

-- 4. Borrar la función vieja
drop function if exists public.es_duena();

-- 5. Machi y Fidel como dueños
update public.profiles
   set rol = 'dueno', nombre = 'Machi'
 where id = (select id from auth.users where email = 'diego@cuna.bo');

update public.profiles
   set rol = 'dueno', nombre = 'Fidel'
 where id = (select id from auth.users where email = 'fidel@cuna.bo');

-- Para revisar cómo quedaron:
select nombre, rol from public.profiles;
