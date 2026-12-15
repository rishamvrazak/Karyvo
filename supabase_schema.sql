
create table if not exists public.resumes (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null default 'Untitled Resume',
  resume jsonb not null,
  template text not null default 'modern',
  section_order jsonb not null,
  is_shared boolean not null default false,
  share_id text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.resumes enable row level security;

create policy "Users can view own resumes"
  on public.resumes for select
  using (auth.uid() = user_id);

create policy "Users can insert own resumes"
  on public.resumes for insert
  with check (auth.uid() = user_id);

create policy "Users can update own resumes"
  on public.resumes for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own resumes"
  on public.resumes for delete
  using (auth.uid() = user_id);

create policy "Public can view shared resumes"
  on public.resumes for select
  using (is_shared = true and share_id is not null);

create index if not exists resumes_user_id_idx
  on public.resumes(user_id);
