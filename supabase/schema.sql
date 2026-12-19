-- System Design Website — Phase 1 schema (Supabase Free)
-- Supabase Dashboard -> SQL Editor -> ye poora paste karke Run karo.

-- 1) Profile (leaderboard ke liye)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Learner',
  xp int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2) Poora progress ek JSON me (done, bookmarks, notes, quiz, flashcards, mock, diagram)
create table if not exists public.user_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 3) Row Level Security: har user sirf apna data
alter table public.profiles enable row level security;
alter table public.user_state enable row level security;

drop policy if exists "profiles read all" on public.profiles;
create policy "profiles read all"
  on public.profiles for select using (true);

drop policy if exists "profiles insert own" on public.profiles;
create policy "profiles insert own"
  on public.profiles for insert with check (auth.uid() = id);

drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own"
  on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "user_state own" on public.user_state;
create policy "user_state own"
  on public.user_state for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 4) Naya user bante hi profile auto-create
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name',
             new.raw_user_meta_data ->> 'name',
             split_part(new.email, '@', 1),
             'Learner')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 5) Leaderboard view (sirf naam + XP public hai)
create or replace view public.leaderboard as
  select display_name, xp, updated_at
  from public.profiles
  order by xp desc
  limit 50;
