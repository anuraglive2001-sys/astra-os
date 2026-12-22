create table public.ai_assistant_rate_limits (
  ip_hash text not null,
  requested_at timestamptz not null default now()
);

create index ai_assistant_rate_limits_ip_time_idx
  on public.ai_assistant_rate_limits (ip_hash, requested_at desc);

alter table public.ai_assistant_rate_limits enable row level security;

revoke all on table public.ai_assistant_rate_limits
  from public, anon, authenticated;

create or replace function public.consume_ai_assistant_quota(p_ip_hash text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  request_count integer;
begin
  delete from public.ai_assistant_rate_limits
  where requested_at < now() - interval '1 hour';

  insert into public.ai_assistant_rate_limits (ip_hash)
  values (p_ip_hash);

  select count(*) into request_count
  from public.ai_assistant_rate_limits
  where ip_hash = p_ip_hash
    and requested_at >= now() - interval '1 hour';

  return request_count <= 20;
end;
$function$;

revoke all on function public.consume_ai_assistant_quota(text)
  from public, anon, authenticated;
grant execute on function public.consume_ai_assistant_quota(text)
  to service_role;
