\set ON_ERROR_STOP on
create role anon;
create role authenticated;
create role service_role bypassrls;
create table public.companies(id uuid primary key);
\ir ../migrations/20261204050000_connect_accounts.sql
\ir ../migrations/20261204051000_connect_event_keys.sql
insert into public.companies values ('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002');
insert into public.connect_accounts(company_id,channel,external_account_id,verified_at,enabled) values
('00000000-0000-0000-0000-000000000001','whatsapp','101',now(),true),
('00000000-0000-0000-0000-000000000002','whatsapp','102',now(),true),
('00000000-0000-0000-0000-000000000002','whatsapp','103',null,false);
set role service_role;
do $$ begin
 if public.reserve_connect_event('whatsapp','101','test') <> 'reserved' then raise exception 'first event'; end if;
 if public.reserve_connect_event('whatsapp','101','test') <> 'duplicate' then raise exception 'duplicate'; end if;
 if public.reserve_connect_event('whatsapp','102','test') <> 'reserved' then raise exception 'account isolation'; end if;
 if public.reserve_connect_event('whatsapp','103','test') <> 'unavailable' then raise exception 'disabled account'; end if;
 if public.reserve_connect_event('whatsapp','999','test') <> 'unavailable' then raise exception 'unknown account'; end if;
 if public.reserve_connect_event('whatsapp','101','') <> 'invalid' then raise exception 'invalid id'; end if;
 if (select count(*) from public.connect_event_keys) <> 2 then raise exception 'event count'; end if;
end $$;
reset role;
