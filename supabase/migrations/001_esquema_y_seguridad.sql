-- ═══════════════════════════════════════════════════════════════════
--  Martin Romero Studio — Esquema de la base + reglas de seguridad (RLS)
--
--  Este archivo junta, en un solo lugar y en orden, todo lo que antes estaba
--  repartido en docs/PLAN-SUPABASE.md. Sirve para:
--    · reconstruir la base desde cero si algún día hace falta (proyecto nuevo);
--    · tener el esquema versionado junto con el código.
--
--  Es "idempotente": se puede correr más de una vez sin romper nada.
--  En tu base actual NO hace falta correrlo; si lo corrés, las tablas quedan
--  como están y las políticas se vuelven a crear idénticas.
--
--  Después de correrlo en un proyecto NUEVO:
--    1. Creá tu usuario en Authentication → Users.
--    2. Marcalo como admin con el bloque del final de este archivo.
--    3. Corré 002_heartbeat.sql.
-- ═══════════════════════════════════════════════════════════════════

-- ── Tablas ─────────────────────────────────────────────────────────

-- Perfiles: una fila por usuario (extiende auth.users)
create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  rol        text not null default 'cliente' check (rol in ('admin','cliente')),
  nombre     text,
  email      text,
  telefono   text,
  cuit_dni   text,
  domicilio  text,
  creado_en  timestamptz not null default now()
);

-- Documentos / presupuestos. El número se autonumera solo.
create table if not exists public.documentos (
  id            uuid primary key default gen_random_uuid(),
  numero        int generated always as identity,
  cliente_id    uuid references public.profiles(id) on delete set null,
  fecha         date not null default current_date,
  items         jsonb not null default '[]',
  total_unico   numeric not null default 0,
  total_mensual numeric not null default 0,
  estado        text not null default 'borrador'
                check (estado in ('borrador','enviado','aceptado','en_proceso','entregado','cancelado')),
  sena_pagada   boolean not null default false,
  saldo         numeric not null default 0,
  creado_por    uuid references public.profiles(id),
  creado_en     timestamptz not null default now()
);

-- Pagos
create table if not exists public.pagos (
  id           uuid primary key default gen_random_uuid(),
  documento_id uuid references public.documentos(id) on delete cascade,
  monto        numeric not null,
  metodo       text,
  fecha        date not null default current_date,
  creado_en    timestamptz not null default now()
);

-- Cambios posteriores del esquema
alter table public.documentos add column if not exists cliente_datos     jsonb;   -- "foto" de los datos del cliente
alter table public.documentos add column if not exists puesta_en_marcha  date;    -- soporte WebApp: inicio (1er mes gratis)
alter table public.documentos add column if not exists soporte_cobrando  boolean not null default false;

-- ── Seguridad (RLS) ────────────────────────────────────────────────

-- ¿El usuario actual es admin?
-- "set search_path" evita que alguien pueda desviar la función con un objeto del mismo nombre en otro esquema.
create or replace function public.es_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and rol = 'admin'
  );
$$;

alter table public.profiles   enable row level security;
alter table public.documentos enable row level security;
alter table public.pagos      enable row level security;

-- PROFILES: el admin ve/edita todo; cada cliente ve solo su propia fila (y no puede modificarla)
drop policy if exists "admin todo profiles"   on public.profiles;
drop policy if exists "cliente ve su perfil"  on public.profiles;
create policy "admin todo profiles"  on public.profiles for all    using (public.es_admin()) with check (public.es_admin());
create policy "cliente ve su perfil" on public.profiles for select using (id = auth.uid());

-- DOCUMENTOS: el admin todo; el cliente solo lee los suyos
drop policy if exists "admin todo documentos"      on public.documentos;
drop policy if exists "cliente ve sus documentos"  on public.documentos;
create policy "admin todo documentos"     on public.documentos for all    using (public.es_admin()) with check (public.es_admin());
create policy "cliente ve sus documentos" on public.documentos for select using (cliente_id = auth.uid());

-- PAGOS: el admin todo; el cliente solo lee los pagos de sus documentos
drop policy if exists "admin todo pagos"      on public.pagos;
drop policy if exists "cliente ve sus pagos"  on public.pagos;
create policy "admin todo pagos" on public.pagos for all using (public.es_admin()) with check (public.es_admin());
create policy "cliente ve sus pagos" on public.pagos for select using (
  exists (select 1 from public.documentos d where d.id = documento_id and d.cliente_id = auth.uid())
);

-- ── Marcarte como admin (solo en un proyecto nuevo) ────────────────
-- Reemplazá el email por el tuyo (el de Authentication → Users) y descomentá:
--
-- insert into public.profiles (id, rol, nombre, email)
-- select id, 'admin', 'Martín Romero', email
-- from auth.users
-- where email = 'TU-EMAIL@ejemplo.com'
-- on conflict (id) do update set rol = 'admin';
