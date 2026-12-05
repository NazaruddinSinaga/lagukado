-- Songs created by signed-in users. Server writes with the secret key; users can only read their own rows.
create table public.songs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  request jsonb not null,
  lyrics text not null,
  provider text not null,
  provider_job_id text not null,
  status text not null default 'queued' check (status in ('queued', 'generating', 'ready', 'failed')),
  audio_url text,
  paid boolean not null default false,
  created_at timestamptz not null default now()
);

create index songs_user_created_idx on public.songs (user_id, created_at desc);

alter table public.songs enable row level security;

create policy "Users read their own songs"
  on public.songs for select
  using (auth.uid() = user_id);
