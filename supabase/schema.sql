-- =====================================================================
-- Guimaps Central Comercial — Schema Supabase (PostgreSQL + RLS)
-- Execute este script no SQL Editor do seu projeto Supabase gratuito.
-- =====================================================================

-- 1. Tabela de colunas do Kanban (Trello)
create table if not exists public.kanban_columns (
  id text primary key,
  title text not null,
  position integer not null default 0,
  color text not null default '#e65c00',
  created_at timestamptz not null default now()
);

-- 2. Tabela de cartões / atividades do Kanban
create table if not exists public.kanban_cards (
  id uuid primary key default gen_random_uuid(),
  column_id text not null references public.kanban_columns(id) on delete cascade,
  title text not null,
  description text not null default '',
  priority text not null default 'media' check (priority in ('baixa', 'media', 'alta', 'urgente')),
  label text not null default '',
  assignee text not null default '',
  due_date date,
  position integer not null default 0,
  checklist jsonb not null default '[]'::jsonb,
  created_by uuid references auth.users(id) on delete set null,
  created_by_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_kanban_cards_column_pos
  on public.kanban_cards(column_id, position);

-- 3. Tabela de notas (Privado vs. Compartilhado)
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  title text not null default '',
  content text not null default '',
  visibility text not null default 'private' check (visibility in ('private', 'shared')),
  color text not null default 'cream' check (color in ('cream', 'orange', 'green', 'blue', 'yellow')),
  pinned boolean not null default false,
  owner_id uuid not null references auth.users(id) on delete cascade,
  owner_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_notes_owner on public.notes(owner_id);
create index if not exists idx_notes_visibility on public.notes(visibility);

-- Trigger para atualizar updated_at automaticamente
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_kanban_cards_updated_at on public.kanban_cards;
create trigger trg_kanban_cards_updated_at
  before update on public.kanban_cards
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_notes_updated_at on public.notes;
create trigger trg_notes_updated_at
  before update on public.notes
  for each row execute function public.handle_updated_at();

-- =====================================================================
-- Row Level Security (RLS) — Privacidade garantida no banco de dados
-- =====================================================================

alter table public.kanban_columns enable row level security;
alter table public.kanban_cards enable row level security;
alter table public.notes enable row level security;

-- Colunas do Kanban: toda a equipe autenticada pode ler e gerenciar
drop policy if exists "Equipe le colunas" on public.kanban_columns;
create policy "Equipe le colunas"
  on public.kanban_columns for select
  to authenticated using (true);

drop policy if exists "Equipe gerencia colunas" on public.kanban_columns;
create policy "Equipe gerencia colunas"
  on public.kanban_columns for all
  to authenticated using (true) with check (true);

-- Cartões do Kanban: toda a equipe autenticada pode ler e gerenciar
drop policy if exists "Equipe le cartoes" on public.kanban_cards;
create policy "Equipe le cartoes"
  on public.kanban_cards for select
  to authenticated using (true);

drop policy if exists "Equipe gerencia cartoes" on public.kanban_cards;
create policy "Equipe gerencia cartoes"
  on public.kanban_cards for all
  to authenticated using (true) with check (true);

-- Notas: PRIVADAS só o dono vê/edita/exclui; COMPARTILHADAS toda a equipe vê/edita
drop policy if exists "Le notas proprias ou compartilhadas" on public.notes;
create policy "Le notas proprias ou compartilhadas"
  on public.notes for select
  to authenticated
  using (visibility = 'shared' or owner_id = auth.uid());

drop policy if exists "Cria proprias notas" on public.notes;
create policy "Cria proprias notas"
  on public.notes for insert
  to authenticated
  with check (owner_id = auth.uid());

drop policy if exists "Atualiza proprias ou compartilhadas" on public.notes;
create policy "Dono atualiza propria nota"
  on public.notes for update
  to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy "Equipe edita conteudo compartilhado"
  on public.notes for update
  to authenticated
  using (visibility = 'shared')
  with check (visibility = 'shared');

-- Impede alteração de owner_id por qualquer usuário
create or replace function public.prevent_note_owner_change()
returns trigger
language plpgsql
as $$
begin
  if new.owner_id is distinct from old.owner_id then
    raise exception 'Não é permitido alterar o autor da nota.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_notes_owner_immutable on public.notes;
create trigger trg_notes_owner_immutable
  before update on public.notes
  for each row execute function public.prevent_note_owner_change();

drop policy if exists "Exclui propria nota ou compartilhada" on public.notes;
create policy "Exclui propria nota ou compartilhada"
  on public.notes for delete
  to authenticated
  using (owner_id = auth.uid());

-- =====================================================================
-- Colunas padrão do quadro comercial
-- =====================================================================
insert into public.kanban_columns (id, title, position, color) values
  ('backlog', 'A fazer', 0, '#64748b'),
  ('doing', 'Em andamento', 1, '#e65c00'),
  ('waiting', 'Aguardando cliente', 2, '#b45309'),
  ('done', 'Concluído', 3, '#176e53')
on conflict (id) do nothing;

-- =====================================================================
-- Realtime (opcional, mas recomendado para ver mudanças ao vivo)
-- =====================================================================
alter publication supabase_realtime add table public.kanban_columns;
alter publication supabase_realtime add table public.kanban_cards;
alter publication supabase_realtime add table public.notes;
