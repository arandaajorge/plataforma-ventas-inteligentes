\set ON_ERROR_STOP on
create role anon;
create role authenticated;
create role service_role;
create table public.company_members(company_id uuid,user_id uuid);
create table public.membership_plans(code text primary key,ai_monthly_limit integer);
create table public.workspace_memberships(company_id uuid primary key,plan_code text,valid_until timestamptz);
create table public.ai_usage_monthly(company_id uuid,month_start date,reserved_requests integer,primary key(company_id,month_start));
\ir ../migrations/20261204049000_ai_global_request_limit.sql
insert into public.membership_plans values ('pro',2);
insert into public.company_members values ('00000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000003'),('00000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000003');
insert into public.workspace_memberships values ('00000000-0000-0000-0000-000000000001','pro',now()+interval '1 day'),('00000000-0000-0000-0000-000000000002','pro',now()+interval '1 day');
do $$ declare a uuid:='00000000-0000-0000-0000-000000000001'; b uuid:='00000000-0000-0000-0000-000000000002'; u uuid:='00000000-0000-0000-0000-000000000003'; begin
if public.reserve_ai_request(a,u) then raise exception 'zero cap failed'; end if;
update public.ai_global_limits set monthly_request_limit=3;
if not public.reserve_ai_request(a,u) then raise exception 'first reservation failed'; end if;
if not public.reserve_ai_request(a,u) then raise exception 'second reservation failed'; end if;
if public.reserve_ai_request(a,u) then raise exception 'individual cap failed'; end if;
if not public.reserve_ai_request(b,u) then raise exception 'third reservation failed'; end if;
if public.reserve_ai_request(b,u) then raise exception 'global cap failed'; end if;
if (select sum(reserved_requests) from public.ai_global_usage)<>3 or (select sum(reserved_requests) from public.ai_usage_monthly)<>3 then raise exception 'counter mismatch'; end if;
end $$;
