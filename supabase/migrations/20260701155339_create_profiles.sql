create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) not null,
  display_name text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Enable Row Level Security (optional)
alter table public.profiles enable row level security;

-- Policy: allow authenticated users to select their own profile
create policy "select_own_profile" on public.profiles for select using (auth.uid() = user_id);

-- Policy: allow insert for authenticated users
create policy "insert_profile" on public.profiles for insert with check (auth.uid() = user_id);
