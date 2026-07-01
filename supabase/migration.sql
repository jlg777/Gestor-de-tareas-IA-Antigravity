-- 1. Crear tablas

create extension if not exists pgcrypto;

-- Tabla de perfiles de usuario (conectada a auth.users)
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null,
  full_name text,
  avatar_url text,
  updated_at timestamptz not null default timezone('utc'::text, now())
);

-- Tabla de proyectos
create table if not exists public.projects (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  description text,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now()),
  user_id uuid references public.profiles(id) on delete cascade not null default auth.uid()
);

-- Tabla de tareas
create table if not exists public.tasks (
  id uuid default gen_random_uuid() primary key,
  project_id uuid references public.projects(id) on delete cascade not null,
  title text not null,
  description text,
  status text not null check (status in ('backlog', 'todo', 'in_progress', 'done')) default 'todo',
  priority text not null check (priority in ('none', 'low', 'medium', 'high', 'urgent')) default 'none',
  assignee_id uuid references public.profiles(id) on delete set null,
  due_date date,
  estimated_hours integer check (estimated_hours >= 0),
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now()),
  user_id uuid references public.profiles(id) on delete cascade not null default auth.uid()
);

create index if not exists idx_projects_user_id on public.projects(user_id);
create index if not exists idx_tasks_project_id on public.tasks(project_id);
create index if not exists idx_tasks_user_id on public.tasks(user_id);
create index if not exists idx_tasks_assignee_id on public.tasks(assignee_id);

-- 2. Habilitar Seguridad a Nivel de Fila (Row Level Security - RLS)
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.tasks enable row level security;

-- 3. Políticas de RLS

-- Políticas para Perfiles
drop policy if exists "Cualquier usuario autenticado puede ver perfiles" on public.profiles;
create policy "Cualquier usuario autenticado puede ver perfiles"
  on public.profiles for select
  to authenticated
  using (true);

drop policy if exists "Los usuarios pueden crear su propio perfil" on public.profiles;
create policy "Los usuarios pueden crear su propio perfil"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "Los usuarios pueden actualizar su propio perfil" on public.profiles;
create policy "Los usuarios pueden actualizar su propio perfil"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id);

-- Políticas para Proyectos
drop policy if exists "Los usuarios pueden ver sus propios proyectos" on public.projects;
create policy "Los usuarios pueden ver sus propios proyectos"
  on public.projects for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Los usuarios pueden crear sus propios proyectos" on public.projects;
create policy "Los usuarios pueden crear sus propios proyectos"
  on public.projects for insert
  to authenticated
  with check (auth.uid() = coalesce(user_id, auth.uid()) and user_id is not null);

drop policy if exists "Los usuarios pueden actualizar sus propios proyectos" on public.projects;
create policy "Los usuarios pueden actualizar sus propios proyectos"
  on public.projects for update
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Los usuarios pueden eliminar sus propios proyectos" on public.projects;
create policy "Los usuarios pueden eliminar sus propios proyectos"
  on public.projects for delete
  to authenticated
  using (auth.uid() = user_id);

-- Políticas para Tareas
drop policy if exists "Los usuarios pueden ver sus propias tareas" on public.tasks;
create policy "Los usuarios pueden ver sus propias tareas"
  on public.tasks for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Los usuarios pueden crear sus propias tareas" on public.tasks;
create policy "Los usuarios pueden crear sus propias tareas"
  on public.tasks for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Los usuarios pueden actualizar sus propias tareas" on public.tasks;
create policy "Los usuarios pueden actualizar sus propias tareas"
  on public.tasks for update
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Los usuarios pueden eliminar sus propias tareas" on public.tasks;
create policy "Los usuarios pueden eliminar sus propias tareas"
  on public.tasks for delete
  to authenticated
  using (auth.uid() = user_id);

-- 4. Triggers y Funciones Auxiliares

-- Trigger para crear un perfil de usuario automáticamente al registrarse en Supabase Auth
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),
    coalesce(new.raw_user_meta_data->>'avatar_url', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Trigger para actualizar el campo updated_at automáticamente
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists handle_projects_updated_at on public.projects;
create trigger handle_projects_updated_at
  before update on public.projects
  for each row execute procedure public.handle_updated_at();

drop trigger if exists handle_tasks_updated_at on public.tasks;
create trigger handle_tasks_updated_at
  before update on public.tasks
  for each row execute procedure public.handle_updated_at();
