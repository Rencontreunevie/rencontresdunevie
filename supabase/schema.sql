-- Rencontres d’une vie — schéma initial Supabase
-- À exécuter dans Supabase > SQL Editor. Les comptes sont réservés aux 18 ans et plus.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  age int not null check (age >= 18 and age <= 110),
  city text,
  bio text check (char_length(coalesce(bio,'')) <= 1000),
  photo_url text,
  interests text[] not null default '{}',
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.likes (
  id bigint generated always as identity primary key,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(sender_id, receiver_id),
  check(sender_id <> receiver_id)
);

create table if not exists public.messages (
  id bigint generated always as identity primary key,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check(char_length(body) between 1 and 3000),
  created_at timestamptz not null default now(),
  check(sender_id <> receiver_id)
);

create table if not exists public.blocks (
  id bigint generated always as identity primary key,
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(blocker_id, blocked_id),
  check(blocker_id <> blocked_id)
);

create table if not exists public.reports (
  id bigint generated always as identity primary key,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reported_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null check(char_length(reason) between 3 and 2000),
  status text not null default 'open' check(status in ('open','reviewing','closed')),
  created_at timestamptz not null default now(),
  check(reporter_id <> reported_id)
);

alter table public.profiles enable row level security;
alter table public.likes enable row level security;
alter table public.messages enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;

-- Profils visibles : lecture réservée aux utilisateurs connectés.
create policy "Visible profiles readable by authenticated users" on public.profiles
for select to authenticated using (is_visible = true or id = auth.uid());
create policy "Members insert their own profile" on public.profiles
for insert to authenticated with check (id = auth.uid());
create policy "Members update their own profile" on public.profiles
for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "Members read likes they sent or received" on public.likes
for select to authenticated using (sender_id = auth.uid() or receiver_id = auth.uid());
create policy "Members send likes as themselves" on public.likes
for insert to authenticated with check (sender_id = auth.uid());
create policy "Members remove their own likes" on public.likes
for delete to authenticated using (sender_id = auth.uid());

create policy "Participants read messages" on public.messages
for select to authenticated using (sender_id = auth.uid() or receiver_id = auth.uid());
create policy "Sender creates own messages" on public.messages
for insert to authenticated with check (sender_id = auth.uid());

create policy "Members read their blocks" on public.blocks
for select to authenticated using (blocker_id = auth.uid());
create policy "Members create their own blocks" on public.blocks
for insert to authenticated with check (blocker_id = auth.uid());
create policy "Members remove their own blocks" on public.blocks
for delete to authenticated using (blocker_id = auth.uid());

create policy "Reporter can create a report" on public.reports
for insert to authenticated with check (reporter_id = auth.uid());
create policy "Reporter can read own reports" on public.reports
for select to authenticated using (reporter_id = auth.uid());

create index if not exists messages_participants_created_idx on public.messages(sender_id, receiver_id, created_at);
create index if not exists profiles_visible_age_idx on public.profiles(is_visible, age);
create index if not exists likes_receiver_idx on public.likes(receiver_id);
