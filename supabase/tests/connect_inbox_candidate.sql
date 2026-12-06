-- Candidate only; not a production migration.
begin;
create table public.connect_pending_messages (
 account_id uuid not null,
 event_id text not null,
 external_sender_id text not null check (external_sender_id ~ '^[0-9]{1,256}$'),
 body text not null check (length(btrim(body)) > 0 and length(body) <= 4000),
 received_at timestamptz not null default now(),
 primary key(account_id,event_id),
 foreign key(account_id,event_id) references public.connect_event_keys(account_id,event_id) on delete cascade
);
create index connect_pending_sender_idx on public.connect_pending_messages(account_id,external_sender_id);
alter table public.connect_pending_messages enable row level security;
revoke all on public.connect_pending_messages from public,anon,authenticated,service_role;
grant select,insert on public.connect_pending_messages to service_role;
do $$ begin
 if has_table_privilege('authenticated','public.connect_pending_messages','SELECT') or has_table_privilege('anon','public.connect_pending_messages','INSERT') then raise exception 'unexpected client access'; end if;
end $$;
rollback;
