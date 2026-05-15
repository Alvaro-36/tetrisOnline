create table if not exists public.highscores (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  score integer not null check (score >= 0),
  created_at timestamptz not null default now()
);

create index if not exists highscores_score_created_at_idx
  on public.highscores (score desc, created_at asc);

alter table public.highscores enable row level security;

drop policy if exists "Public can read highscores" on public.highscores;
create policy "Public can read highscores"
  on public.highscores
  for select
  to anon
  using (true);

drop policy if exists "Public can insert highscores" on public.highscores;
create policy "Public can insert highscores"
  on public.highscores
  for insert
  to anon
  with check (true);