create extension if not exists "uuid-ossp";

create table if not exists public.spins (
 id uuid primary key default uuid_generate_v4(),
 name text not null,
 email text not null unique,
 prize text not null,
 code text,
 timestamp timestamptz not null default now()
);

alter table public.spins enable row level security;
create policy "allow read" on public.spins for select using (true);
