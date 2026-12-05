create table public.connect_event_keys (
 account_id uuid not null references public.connect_accounts(id) on delete cascade,
 event_id text not null check(length(event_id) between 1 and 512),
 received_at timestamptz not null default now(),
 primary key(account_id,event_id)
);
alter table public.connect_event_keys enable row level security;
revoke all on public.connect_event_keys from public,anon,authenticated,service_role;
grant select,insert on public.connect_event_keys to service_role;
create function public.reserve_connect_event(p_channel text,p_external_account_id text,p_event_id text)
returns text language plpgsql security invoker set search_path='' as $$
declare aid uuid;
begin
 if p_event_id is null or length(p_event_id) not between 1 and 512 then return 'invalid'; end if;
 select id into aid from public.connect_accounts where channel=p_channel and external_account_id=p_external_account_id and enabled and verified_at is not null for share;
 if not found then return 'unavailable'; end if;
 insert into public.connect_event_keys(account_id,event_id) values(aid,p_event_id) on conflict do nothing;
 if found then return 'reserved'; end if;
 return 'duplicate';
end;
$$;
revoke all on function public.reserve_connect_event(text,text,text) from public,anon,authenticated;
grant execute on function public.reserve_connect_event(text,text,text) to service_role;
