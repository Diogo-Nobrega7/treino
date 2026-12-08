-- Treino em casa — esquema inicial.
-- Rodar UMA vez no Supabase: SQL Editor → New query → colar tudo → Run.
-- Depois rodar supabase/seed.sql (o programa de treino).

-- ---------------------------------------------------------------- catálogo (leitura para logado, escrita só pelo painel)
create table if not exists exercicios (
  id serial primary key,
  slug text unique not null,
  nome text not null,
  nome_en text,
  tipo text not null check (tipo in ('maquina','peso_corporal','alongamento','aquecimento')),
  grupo text not null check (grupo in ('superior','inferior','core')),
  musculos_principais text[] not null default '{}',
  musculos_secundarios text[] not null default '{}',
  passo_a_passo text[] not null default '{}',
  erros_comuns text[] not null default '{}',
  respiracao text,
  gif_url text,
  video_url text,
  unidade text not null default 'reps' check (unidade in ('reps','segundos')),
  por_lado boolean not null default false,
  passo_progressao int,                 -- peso corporal: quanto a meta sobe (2 reps ou 5 s)
  registra_carga boolean not null default false,
  dica_estacao text
);

create table if not exists treinos (
  id serial primary key,
  codigo text unique not null check (codigo in ('A','B','LEVE')),
  nome text not null
);

create table if not exists treino_exercicios (
  id serial primary key,
  treino_id int not null references treinos(id) on delete cascade,
  exercicio_id int not null references exercicios(id),
  bloco text not null default 'principal' check (bloco in ('aquecimento','principal','alongamento')),
  ordem int not null,
  series int not null,
  reps_min int,
  reps_max int,
  teto int,                             -- teto para peso corporal (reps ou segundos)
  prescricao text,                      -- texto pronto ("3 min", "30 s cada lado")
  unique (treino_id, ordem)
);

-- ---------------------------------------------------------------- dados do usuário
create table if not exists sessoes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  treino_id int not null references treinos(id),
  data date not null default current_date,
  dor_joelho boolean not null default false,
  observacao text,
  concluida boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists sessoes_user_data on sessoes (user_id, data);

create table if not exists series (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  sessao_id uuid not null references sessoes(id) on delete cascade,
  exercicio_id int not null references exercicios(id),
  numero int not null,
  carga_kg numeric,                     -- null para peso corporal
  reps int,                             -- ou segundos, conforme exercicios.unidade
  rir int check (rir between 0 and 5)
);
create index if not exists series_sessao on series (sessao_id);
create index if not exists series_user_ex on series (user_id, exercicio_id);

create table if not exists progressao (
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  exercicio_id int not null references exercicios(id),
  carga_kg numeric,
  meta_reps int,
  series int,
  motivo text,
  dica text,
  atualizado_em timestamptz not null default now(),
  primary key (user_id, exercicio_id)
);

create table if not exists configuracoes (
  user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  incremento_placa_kg numeric not null default 5 check (incremento_placa_kg > 0),
  meta_treinos_semana int not null default 4 check (meta_treinos_semana between 1 and 7),
  data_inicio date not null default current_date,
  series_por_exercicio int not null default 2 check (series_por_exercicio between 1 and 5),
  descanso_seg int not null default 90 check (descanso_seg between 30 and 300),
  aviso_visto boolean not null default false
);

-- ---------------------------------------------------------------- segurança (RLS)
alter table exercicios enable row level security;
alter table treinos enable row level security;
alter table treino_exercicios enable row level security;
alter table sessoes enable row level security;
alter table series enable row level security;
alter table progressao enable row level security;
alter table configuracoes enable row level security;

-- Catálogo: só leitura para quem está logado. Sem política de escrita = só o painel do Supabase escreve.
create policy "catalogo: leitura" on exercicios for select to authenticated using (true);
create policy "catalogo: leitura" on treinos for select to authenticated using (true);
create policy "catalogo: leitura" on treino_exercicios for select to authenticated using (true);

-- Dados pessoais: cada um só vê e mexe no que é seu.
create policy "so o dono" on sessoes for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "so o dono" on series for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "so o dono" on progressao for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "so o dono" on configuracoes for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Uma série só pode apontar para uma sessão do próprio usuário.
create or replace function series_da_propria_sessao() returns trigger language plpgsql security invoker as $$
begin
  if not exists (select 1 from sessoes s where s.id = new.sessao_id and s.user_id = new.user_id) then
    raise exception 'Sessão não encontrada';
  end if;
  return new;
end $$;
drop trigger if exists series_sessao_check on series;
create trigger series_sessao_check before insert or update on series for each row execute function series_da_propria_sessao();
