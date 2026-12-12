-- =====================================================================
-- TUTOR UNIVERSITARIO · Esquema inicial de Supabase
-- Pegar completo en: Supabase > SQL Editor > New query > Run
-- ANTES de ejecutar: cambia 'TU_CORREO_ADMIN@ejemplo.com' (sección 2).
-- =====================================================================

-- 1) Tabla de solicitudes de acceso ------------------------------------
create table public.usuarios_acceso (
  id              uuid primary key default gen_random_uuid(),
  email           text not null unique
                  check (email = lower(trim(email))
                         and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  carrera         text not null
                  check (char_length(trim(carrera)) between 2 and 120),
  estado          text not null default 'pendiente'
                  check (estado in ('pendiente', 'aprobado', 'rechazado')),
  fecha_solicitud timestamptz not null default now(),
  fecha_revision  timestamptz            -- se llena sola al aprobar/rechazar
);

create index usuarios_acceso_estado_idx
  on public.usuarios_acceso (estado, fecha_solicitud desc);

-- 2) Administrador(es), identificados por correo ------------------------
create table public.administradores (
  email text primary key check (email = lower(trim(email)))
);
-- RLS activo y SIN políticas: nadie la lee ni la modifica desde la app.
alter table public.administradores enable row level security;

insert into public.administradores (email)
values (lower('TU_CORREO_ADMIN@ejemplo.com'));

-- 3) Funciones de apoyo ------------------------------------------------
-- ¿El usuario con sesión iniciada es administrador?
create or replace function public.es_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.administradores
    where email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- Estado de acceso del usuario con sesión ('aprobado' si es admin).
-- La usa el middleware: devuelve null si no hay solicitud.
create or replace function public.mi_estado_acceso()
returns text
language sql stable security definer set search_path = ''
as $$
  select case
    when public.es_admin() then 'aprobado'
    else (select estado from public.usuarios_acceso
          where email = lower(coalesce(auth.jwt() ->> 'email', '')))
  end;
$$;

-- Crear solicitud desde el formulario público. Siempre entra como
-- 'pendiente'; si el correo ya existe no cambia nada (un rechazado
-- no puede "re-solicitar" para saltarse la revisión).
create or replace function public.solicitar_acceso(p_email text, p_carrera text)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.usuarios_acceso (email, carrera)
  values (lower(trim(p_email)), trim(p_carrera))
  on conflict (email) do nothing;
end;
$$;

-- Marca fecha_revision cuando cambia el estado.
create or replace function public.marcar_revision()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  if new.estado is distinct from old.estado then
    new.fecha_revision := now();
  end if;
  return new;
end;
$$;

create trigger usuarios_acceso_revision
  before update on public.usuarios_acceso
  for each row execute function public.marcar_revision();

-- 4) Row Level Security ------------------------------------------------
alter table public.usuarios_acceso enable row level security;

-- Leer: cada usuario ve solo su fila; el admin ve todas.
create policy "leer propia solicitud o todas si admin"
  on public.usuarios_acceso for select to authenticated
  using (email = lower(auth.jwt() ->> 'email') or public.es_admin());

-- Actualizar: solo el admin (aprobar / rechazar / revocar).
create policy "solo admin cambia estado"
  on public.usuarios_acceso for update to authenticated
  using (public.es_admin())
  with check (public.es_admin());

-- Sin políticas de INSERT ni DELETE: las inserciones pasan solo por
-- solicitar_acceso(); no se borran filas desde la app.

-- 5) Permisos (defensa extra además de RLS) ----------------------------
revoke all on public.usuarios_acceso from anon, authenticated;
grant select on public.usuarios_acceso to authenticated;
grant update (estado) on public.usuarios_acceso to authenticated;  -- solo esa columna

revoke all on public.administradores from anon, authenticated;

revoke all on function public.es_admin()                    from public, anon, authenticated;
revoke all on function public.mi_estado_acceso()            from public, anon, authenticated;
revoke all on function public.solicitar_acceso(text, text)  from public, anon, authenticated;
revoke all on function public.marcar_revision()             from public, anon, authenticated;

grant execute on function public.es_admin()                   to authenticated;
grant execute on function public.mi_estado_acceso()           to authenticated;
grant execute on function public.solicitar_acceso(text, text) to anon, authenticated;
