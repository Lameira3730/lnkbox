-- Auditoria pré-deploy: anonimizar IPs das visualizações (RGPD).
-- viewer_ip -> ip_hash (HMAC-SHA256). O IP em claro nunca é guardado.
-- Aplicar no Supabase: SQL Editor -> colar e executar.

alter table public.views drop column if exists viewer_ip;
alter table public.views add column if not exists ip_hash text;

-- Índice para o rate-limit (contagem por ip_hash nos últimos 60s).
create index if not exists views_ip_hash_created_idx
  on public.views (ip_hash, created_at desc);

-- Rate-limit anti-spam: função security definer para os visitantes anónimos
-- poderem contar visualizações do seu IP (hash) sem SELECT direto na tabela.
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
