-- ODESA: схема для хранения прогресса в Supabase (необязательно).
-- По умолчанию прогресс живёт в localStorage браузера. Эта таблица повторяет
-- структуру ProgressState (src/lib/progress.ts) и позволяет хранить её на сервере.

create table if not exists public.progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  state      jsonb not null,              -- ProgressState, version = 1
  updated_at timestamptz not null default now()
);

alter table public.progress enable row level security;

create policy "progress: read own"   on public.progress for select using (auth.uid() = user_id);
create policy "progress: insert own" on public.progress for insert with check (auth.uid() = user_id);
create policy "progress: update own" on public.progress for update using (auth.uid() = user_id);
create policy "progress: delete own" on public.progress for delete using (auth.uid() = user_id);
