-- ============================================================
-- LnkBox - Schema Supabase (executar no SQL Editor)
-- ============================================================

-- 1. Tabela de perfis (1:1 com auth.users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  full_name text,
  accent_color text default '#3b82f6',
  cv_locale text not null default 'pt'
    constraint profiles_cv_locale_check check (cv_locale in ('pt', 'en', 'es', 'fr', 'de')),
  cv_data jsonb default '{
    "profile": {},
    "about": "",
    "experience": [],
    "skills": [],
    "projects": [],
    "education": []
  }'::jsonb,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- 2. Row Level Security
alter table public.profiles enable row level security;

-- Qualquer pessoa (incl. anónimos) pode ver perfis -> página pública /p/[username]
create policy "Profiles are publicly viewable"
  on public.profiles for select
  using (true);

-- Apenas o dono pode inserir o próprio perfil
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Apenas o dono pode atualizar o próprio perfil
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Apenas o dono pode apagar o próprio perfil
create policy "Users can delete own profile"
  on public.profiles for delete
  using (auth.uid() = id);

-- 3. Trigger: criar perfil automaticamente no registo (auth.users)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, username, full_name)
  values (
    new.id,
    -- username provisório único baseado no email; pode ser alterado depois
    coalesce(
      nullif(split_part(new.email, '@', 1), ''),
      'user-' || substr(new.id::text, 1, 8)
    ),
    new.raw_user_meta_data ->> 'full_name'
  )
  on conflict (username) do update
    set username = 'user-' || substr(new.id::text, 1, 8);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4. Trigger: atualizar updated_at automaticamente
create or replace function public.update_updated_at_column()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$;

create trigger update_profiles_updated_at
  before update on public.profiles
  for each row execute function public.update_updated_at_column();

-- 5. Storage: bucket público para fotos de perfil
insert into storage.buckets (id, name, public)
values ('cv-assets', 'cv-assets', true)
on conflict (id) do nothing;

-- Leitura pública (a foto aparece na página pública /p/[username])
create policy "cv-assets public read"
  on storage.objects for select
  using (bucket_id = 'cv-assets');

-- Escrita apenas do dono (caminho {userId}/...)
create policy "cv-assets owner insert"
  on storage.objects for insert
  with check (bucket_id = 'cv-assets' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "cv-assets owner update"
  on storage.objects for update
  using (bucket_id = 'cv-assets' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "cv-assets owner delete"
  on storage.objects for delete
  using (bucket_id = 'cv-assets' and auth.uid()::text = (storage.foldername(name))[1]);

-- 6. Eliminar conta: apaga o auth.users (cascade apaga a linha em profiles)
-- e as fotos do storage, tudo numa só transação.
-- Executar no SQL Editor do Supabase após esta secção.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Fotos do perfil em cv-assets/{userId}/...
  delete from storage.objects
  where bucket_id = 'cv-assets'
    and (storage.foldername(name))[1] = auth.uid()::text;

  -- O utilizador; o "on delete cascade" em profiles remove a linha do CV
  delete from auth.users where id = auth.uid();
end;
$$;

-- Apenas utilizadores autenticados podem chamar (apaga só o próprio)
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- 7. Visualizações (Analytics): rastreio anonimizado da página pública /p/[username]
create table if not exists public.views (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  ip_hash text,
  user_agent text,
  city text,
  country text,
  device_type text,
  ref_company text,
  duration_seconds integer not null default 0
    constraint views_duration_seconds_range check (duration_seconds between 0 and 86400),
  last_heartbeat_at timestamptz not null default timezone('utc'::text, now()),
  created_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists views_profile_created_idx
  on public.views (profile_id, created_at desc);

create index if not exists views_profile_ref_created_idx
  on public.views (profile_id, ref_company, created_at desc);

create index if not exists views_ip_hash_created_idx
  on public.views (ip_hash, created_at desc);

alter table public.views enable row level security;

-- Qualquer visitante (incl. anónimos) pode registar uma visualização;
-- só para perfis que existem.
create policy "Views are publicly insertable"
  on public.views for insert
  with check (exists (
    select 1 from public.profiles p where p.id = profile_id
  ));

-- Apenas o dono do perfil pode consultar as próprias visualizações.
create policy "Users can view own views"
  on public.views for select
  using (auth.uid() = profile_id);

-- Rate-limit anti-spam: conta visualizações recentes do mesmo IP (hash).
-- security definer + grants específicos para que visitantes anónimos possam
-- contar SEM ter SELECT direto na tabela (o RLS acima continua a aplicar-se).
create or replace function public.count_recent_views(p_ip_hash text)
returns bigint
language sql
security definer
set search_path = public
stable
as $$
  select count(*)
  from public.views
  where ip_hash = p_ip_hash
    and created_at >= now() - interval '60 seconds';
$$;

revoke all on function public.count_recent_views(text) from public, anon;
grant execute on function public.count_recent_views(text) to anon, authenticated;

-- 8. Estado Pro: is_pro (boolean) + validade opcional (NULL = vitalício)
alter table public.profiles add column if not exists is_pro boolean not null default false;
alter table public.profiles add column if not exists pro_expires_at timestamptz;
