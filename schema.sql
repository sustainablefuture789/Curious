-- ============================================================================
-- Curious — database schema + Row Level Security
-- Run in Supabase SQL editor. RLS keeps private data private on the server.
-- ============================================================================

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  age int not null check (age >= 18),          -- 18+ enforced at the DB level
  country text,
  city text,
  bio text,
  interests text[] default '{}',
  languages text[] default '{}',
  show_online boolean default true,
  show_city boolean default true,
  created_at timestamptz default now()
);

-- Connections (friend requests / friendships)
create table if not exists connections (
  id bigint generated always as identity primary key,
  requester uuid references auth.users(id) on delete cascade,
  addressee uuid references auth.users(id) on delete cascade,
  status text default 'pending' check (status in ('pending','accepted','blocked')),
  created_at timestamptz default now(),
  unique (requester, addressee)
);

-- Messages (only between accepted connections — enforce in policy/app)
create table if not exists messages (
  id bigint generated always as identity primary key,
  sender uuid references auth.users(id) on delete cascade,
  recipient uuid references auth.users(id) on delete cascade,
  body text,
  image_path text,               -- path in private storage bucket, not a public URL
  created_at timestamptz default now(),
  read_at timestamptz
);

-- Reports
create table if not exists reports (
  id bigint generated always as identity primary key,
  reporter uuid references auth.users(id) on delete cascade,
  reported uuid references auth.users(id) on delete cascade,
  reason text,
  created_at timestamptz default now()
);

-- Enable RLS
alter table profiles    enable row level security;
alter table connections enable row level security;
alter table messages    enable row level security;
alter table reports     enable row level security;

-- Profiles: anyone signed in can read public profiles; you can only edit your own.
create policy "read profiles"   on profiles for select using (true);
create policy "update own"      on profiles for update using (auth.uid() = id);
create policy "insert own"      on profiles for insert with check (auth.uid() = id);

-- Messages: you can read/send only messages you're part of.
create policy "read own msgs"   on messages for select using (auth.uid() in (sender, recipient));
create policy "send msgs"       on messages for insert with check (auth.uid() = sender);

-- Connections: you can see and act on rows involving you.
create policy "see conns"       on connections for select using (auth.uid() in (requester, addressee));
create policy "make conns"      on connections for insert with check (auth.uid() = requester);
create policy "update conns"    on connections for update using (auth.uid() in (requester, addressee));

-- Reports: you can file a report; only admins read them (via service role).
create policy "file report"     on reports for insert with check (auth.uid() = reporter);
