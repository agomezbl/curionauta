-- =====================================================================
-- Rincón del Abuelo · consultas, planos, cuaderno del piso, costes y mejoras
-- Se pega en Supabase → SQL Editor → New query → Run (el mismo proyecto de la Estación).
-- No borra nada y se puede pasar dos veces sin problema. No toca ninguna tabla de Rutinator ni de la Estación.
--
-- Nadie lee estas tablas desde el navegador: solo la Edge Function «abuelo», con su clave de servidor.
-- Por eso tienen la seguridad por filas activada y ninguna regla para anon ni authenticated:
-- la cuenta de Nil, o cualquiera con la clave pública, no ve nada.
-- =====================================================================

create table if not exists abuelo_ajustes (
  id int primary key default 1 check (id = 1),
  pin_hash text,                -- PBKDF2 del código de 4 cifras (nunca el código)
  pin_sal text,
  max_dia int not null default 10 check (max_dia between 0 and 50),
  presupuesto_usd numeric(8,2) not null default 15 check (presupuesto_usd between 0 and 500),
  esfuerzo text not null default 'medium' check (esfuerzo in ('low', 'medium', 'high')),
  pausado boolean not null default false,
  limpieza_audios date,
  actualizado timestamptz not null default now()
);
insert into abuelo_ajustes (id) values (1) on conflict (id) do nothing;

create table if not exists abuelo_sesiones (
  token_hash text primary key,
  tipo text not null check (tipo in ('abuelo', 'panel')),
  creada timestamptz not null default now(),
  caduca timestamptz not null
);

create table if not exists abuelo_intentos (
  id bigserial primary key,
  tipo text not null check (tipo in ('abuelo', 'panel')),
  creado timestamptz not null default now()
);
create index if not exists abuelo_intentos_idx on abuelo_intentos (tipo, creado);

create table if not exists abuelo_consultas (
  id uuid primary key default gen_random_uuid(),
  creada timestamptz not null default now(),
  actualizada timestamptz not null default now(),
  estado text not null default 'hablando'
    check (estado in ('hablando', 'ficha', 'dibujando', 'revisando', 'lista', 'fallo', 'cerrada')),
  titulo text check (titulo is null or char_length(titulo) <= 200),
  rondas int not null default 0,
  ficha jsonb,
  plano jsonb,                  -- { plano, informe } del Delineante
  comprobacion jsonb,           -- resultado de comprobar.js
  revision jsonb,               -- respuesta del Revisor (+ dudas si se entregó sin aprobar)
  notas_rehacer text,
  intentos_dibujo int not null default 0,
  dibujo_empezado timestamptz,
  valoracion text check (valoracion in ('si', 'regular', 'no')),
  version_prompts text,
  proyecto text                 -- para el futuro «proyecto abuelo» (miniproyectos)
);
create index if not exists abuelo_consultas_creada_idx on abuelo_consultas (creada desc);

create table if not exists abuelo_mensajes (
  id bigserial primary key,
  consulta_id uuid not null references abuelo_consultas(id) on delete cascade,
  creado timestamptz not null default now(),
  autor text not null check (autor in ('abuelo', 'aparejador')),
  texto text not null default '' check (char_length(texto) <= 8000),
  datos jsonb,                  -- respuesta completa del Capataz (preguntas, ficha…)
  audio_path text,              -- se borra a los 30 días; el texto se queda
  fotos text[] not null default '{}'
);
create index if not exists abuelo_mensajes_consulta_idx on abuelo_mensajes (consulta_id, id);

create table if not exists abuelo_cuaderno (
  id bigserial primary key,
  clave text not null check (char_length(clave) between 1 and 120),
  valor text not null check (char_length(valor) between 1 and 600),
  origen text not null default 'abuelo' check (origen in ('abuelo', 'panel')),
  creado timestamptz not null default now(),
  actualizado timestamptz not null default now()
);
create unique index if not exists abuelo_cuaderno_clave_idx on abuelo_cuaderno (lower(clave));

create table if not exists abuelo_costes (
  id bigserial primary key,
  consulta_id uuid references abuelo_consultas(id) on delete set null,
  creado timestamptz not null default now(),
  agente text not null check (agente in ('transcripcion', 'capataz', 'delineante', 'revisor')),
  modelo text not null,
  entrada int not null default 0,
  cache_leida int not null default 0,
  cache_escrita int not null default 0,
  salida int not null default 0,
  segundos numeric(7,2) not null default 0,
  usd numeric(10,5) not null default 0
);
create index if not exists abuelo_costes_creado_idx on abuelo_costes (creado);

create table if not exists abuelo_mejoras (
  id bigserial primary key,
  consulta_id uuid references abuelo_consultas(id) on delete set null,
  creado timestamptz not null default now(),
  texto text not null check (char_length(texto) between 1 and 2000),
  hecha boolean not null default false
);

alter table abuelo_ajustes enable row level security;
alter table abuelo_sesiones enable row level security;
alter table abuelo_intentos enable row level security;
alter table abuelo_consultas enable row level security;
alter table abuelo_mensajes enable row level security;
alter table abuelo_cuaderno enable row level security;
alter table abuelo_costes enable row level security;
alter table abuelo_mejoras enable row level security;

revoke all on abuelo_ajustes, abuelo_sesiones, abuelo_intentos, abuelo_consultas, abuelo_mensajes,
  abuelo_cuaderno, abuelo_costes, abuelo_mejoras from anon, authenticated;
revoke all on sequence abuelo_intentos_id_seq, abuelo_mensajes_id_seq, abuelo_cuaderno_id_seq,
  abuelo_costes_id_seq, abuelo_mejoras_id_seq from anon, authenticated;
grant all on abuelo_ajustes, abuelo_sesiones, abuelo_intentos, abuelo_consultas, abuelo_mensajes,
  abuelo_cuaderno, abuelo_costes, abuelo_mejoras to service_role;
grant usage, select on sequence abuelo_intentos_id_seq, abuelo_mensajes_id_seq, abuelo_cuaderno_id_seq,
  abuelo_costes_id_seq, abuelo_mejoras_id_seq to service_role;

-- Cuentas para los límites y el panel (hora de Madrid). Solo la función del servidor puede llamarla.
create or replace function abuelo_cuentas() returns json
language sql stable security definer set search_path = public, pg_temp as $$
  with t as (
    select (date_trunc('month', now() at time zone 'Europe/Madrid')) at time zone 'Europe/Madrid' as mes,
           (date_trunc('day', now() at time zone 'Europe/Madrid')) at time zone 'Europe/Madrid' as hoy
  )
  select json_build_object(
    'gasto_mes', coalesce((select sum(usd) from abuelo_costes, t where creado >= t.mes), 0),
    'gasto_hoy', coalesce((select sum(usd) from abuelo_costes, t where creado >= t.hoy), 0),
    'planos_hoy', (select count(distinct consulta_id) from abuelo_costes, t where agente = 'delineante' and creado >= t.hoy),
    'por_agente', coalesce((select json_object_agg(agente, u) from (select agente, sum(usd) u from abuelo_costes, t where creado >= t.mes group by agente) x), '{}'::json),
    'consultas_mes', (select count(*) from abuelo_consultas, t where creada >= t.mes),
    'planos_mes', (select count(*) from abuelo_consultas, t where creada >= t.mes and plano is not null),
    'valoraciones', coalesce((select json_object_agg(valoracion, n) from (select valoracion, count(*) n from abuelo_consultas where valoracion is not null group by valoracion) v), '{}'::json),
    'alertas', (select count(*) from abuelo_consultas where estado = 'fallo' or (revision ? 'dudas'))
  ) from t
$$;
revoke all on function abuelo_cuentas() from public, anon, authenticated;
grant execute on function abuelo_cuentas() to service_role;

-- Carpeta privada para audios, fotos y croquis (sin reglas: solo entra la función del servidor).
insert into storage.buckets (id, name, public) values ('abuelo', 'abuelo', false) on conflict (id) do nothing;
