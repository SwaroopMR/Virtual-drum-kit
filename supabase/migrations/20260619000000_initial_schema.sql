-- supabase/migrations/20260619000000_initial_schema.sql

-- 1. Create users table
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  username text unique,
  avatar_url text,
  created_at timestamptz default now()
);

-- 2. Create recordings table
create table public.recordings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  recording_name text not null,
  recording_data jsonb not null, -- Stores array of keypress events: [{ key: "A", time: 100 }]
  duration numeric not null,     -- Duration in seconds
  created_at timestamptz default now()
);

-- 3. Create leaderboard table
create table public.leaderboard (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  score integer not null default 0,
  updated_at timestamptz default now()
);

-- 4. Enable Row Level Security (RLS)
alter table public.users enable row level security;
alter table public.recordings enable row level security;
alter table public.leaderboard enable row level security;

-- 5. Create RLS Policies

-- Users Policies:
-- Allow anyone to view profiles
create policy "Allow public read profiles" on public.users
  for select using (true);

-- Allow users to update their own profile
create policy "Allow owners to update profiles" on public.users
  for update using (auth.uid() = id);

-- Recordings Policies:
-- Allow anyone to view recordings
create policy "Allow public read recordings" on public.recordings
  for select using (true);

-- Allow authenticated users to create recordings for themselves
create policy "Allow owners to create recordings" on public.recordings
  for insert with check (auth.uid() = user_id);

-- Allow users to update their own recordings
create policy "Allow owners to update recordings" on public.recordings
  for update using (auth.uid() = user_id);

-- Allow users to delete their own recordings
create policy "Allow owners to delete recordings" on public.recordings
  for delete using (auth.uid() = user_id);

-- Leaderboard Policies:
-- Allow anyone to view leaderboard
create policy "Allow public read leaderboard" on public.leaderboard
  for select using (true);

-- Note: No direct write policies for leaderboard table because scores are updated automatically via database triggers.

-- 6. Trigger to sync auth.users to public.users on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, username, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'username', substring(new.email from '^[^@]+')),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 7. Function and Trigger to update user scores in leaderboard automatically
create or replace function public.update_user_score(u_id uuid)
returns void as $$
declare
  rec_count integer;
  total_duration numeric;
  calculated_score integer;
begin
  -- Fetch total recordings count and sum of durations for the user
  select count(*), coalesce(sum(duration), 0)
  into rec_count, total_duration
  from public.recordings
  where user_id = u_id;

  -- Formula: 50 points per recording + 1 point per second of recording duration
  calculated_score := (rec_count * 50) + floor(total_duration);

  -- Upsert leaderboard entry
  insert into public.leaderboard (user_id, score, updated_at)
  values (u_id, calculated_score, now())
  on conflict (user_id)
  do update set
    score = excluded.score,
    updated_at = now();
end;
$$ language plpgsql security definer;

create or replace function public.on_recording_change()
returns trigger as $$
begin
  if (tg_op = 'INSERT' or tg_op = 'UPDATE') then
    perform public.update_user_score(new.user_id);
    return new;
  elsif (tg_op = 'DELETE') then
    perform public.update_user_score(old.user_id);
    return old;
  end if;
  return null;
end;
$$ language plpgsql security definer;

create trigger on_recording_change_trigger
  after insert or update or delete on public.recordings
  for each row execute procedure public.on_recording_change();
