\set ON_ERROR_STOP on
create table public.leads(id uuid primary key,company_id uuid not null references public.companies(id));
\ir ../migrations/20261204052000_connect_identities.sql
\ir ../migrations/20261204053000_connect_inbound_messages.sql
insert into public.leads values ('00000000-0000-0000-0000-000000000011','00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000012','00000000-0000-0000-0000-000000000002');
do $$ begin
 begin
 insert into public.connect_identities(company_id,account_id,external_sender_id,lead_id)
 select company_id,id,'wrong','00000000-0000-0000-0000-000000000012' from public.connect_accounts where external_account_id='101';
 raise exception 'cross workspace accepted';
 exception when foreign_key_violation then null; end;
end $$;
insert into public.connect_identities(company_id,account_id,external_sender_id,lead_id)
select company_id,id,'sender','00000000-0000-0000-0000-000000000011' from public.connect_accounts where external_account_id='101';
set role service_role;
do $$ begin
 if public.store_connect_message('whatsapp','101','msg1','sender','hola') <> 'stored' then raise exception 'store'; end if;
 if public.store_connect_message('whatsapp','101','msg1','sender','hola') <> 'duplicate' then raise exception 'duplicate'; end if;
 if public.store_connect_message('whatsapp','102','msg2','sender','hola') <> 'unknown_sender' then raise exception 'unknown sender'; end if;
 if (select count(*) from public.connect_inbound_messages) <> 1 then raise exception 'message count'; end if;
end $$;
reset role;
create function public.test_reject_message() returns trigger language plpgsql as $$ begin raise exception 'synthetic failure' using errcode='P0002'; end $$;
create trigger test_reject before insert on public.connect_inbound_messages for each row execute function public.test_reject_message();
set role service_role;
do $$ begin
 begin
 perform public.store_connect_message('whatsapp','101','retry','sender','hola');
 raise exception 'expected failure missing';
 exception when no_data_found then null; end;
 if exists(select 1 from public.connect_event_keys where event_id='retry') then raise exception 'reservation not rolled back'; end if;
end $$;
reset role;
drop trigger test_reject on public.connect_inbound_messages;
set role service_role;
do $$ begin
 if public.store_connect_message('whatsapp','101','retry','sender','hola') <> 'stored' then raise exception 'retry failed'; end if;
end $$;
reset role;
