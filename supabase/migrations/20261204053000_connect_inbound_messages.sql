create table public.connect_inbound_messages (
 account_id uuid not null,
 event_id text not null,
 external_sender_id text not null,
 body text not null check(length(body) between 1 and 4000),
 received_at timestamptz not null default now(),
 primary key(account_id,event_id),
 foreign key(account_id,event_id) references public.connect_event_keys(account_id,event_id) on delete cascade,
 foreign key(account_id,external_sender_id) references public.connect_identities(account_id,external_sender_id) on delete cascade
);
create index connect_inbound_sender_idx on public.connect_inbound_messages(account_id,external_sender_id);
alter table public.connect_inbound_messages enable row level security;
revoke all on public.connect_inbound_messages from public,anon,authenticated,service_role;
grant select,insert on public.connect_inbound_messages to service_role;
create function public.store_connect_message(p_channel text,p_external_account_id text,p_event_id text,p_sender text,p_body text)
returns text language plpgsql security invoker set search_path='' as $$
declare aid uuid; outcome text;
begin
 if p_body is null or length(btrim(p_body))=0 or length(p_body)>4000 or p_sender is null or length(p_sender) not between 1 and 256 then return 'invalid'; end if;
 select id into aid from public.connect_accounts where channel=p_channel and external_account_id=p_external_account_id and enabled and verified_at is not null for share;
 if not found then return 'unavailable'; end if;
 if not exists(select 1 from public.connect_identities where account_id=aid and external_sender_id=p_sender) then return 'unknown_sender'; end if;
 outcome:=public.reserve_connect_event(p_channel,p_external_account_id,p_event_id);
 if outcome <> 'reserved' then return outcome; end if;
 insert into public.connect_inbound_messages(account_id,event_id,external_sender_id,body) values(aid,p_event_id,p_sender,p_body);
 return 'stored';
end;
$$;
revoke all on function public.store_connect_message(text,text,text,text,text) from public,anon,authenticated;
grant execute on function public.store_connect_message(text,text,text,text,text) to service_role;
