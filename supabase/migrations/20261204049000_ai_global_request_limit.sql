create table public.ai_global_limits (
singleton boolean primary key default true check(singleton),
monthly_request_limit integer not null default 0 check(monthly_request_limit between 0 and 1000000)
);
insert into public.ai_global_limits(singleton,monthly_request_limit) values(true,0);
create table public.ai_global_usage (
month_start date primary key,
reserved_requests integer not null check(reserved_requests>=0)
);
alter table public.ai_global_limits enable row level security;
alter table public.ai_global_usage enable row level security;
revoke all on public.ai_global_limits,public.ai_global_usage from public,anon,authenticated;
grant select on public.ai_global_limits to service_role;
grant select,insert,update on public.ai_global_usage to service_role;
create or replace function public.reserve_ai_request(workspace uuid, actor uuid) returns boolean language plpgsql security invoker set search_path='' as $$
declare cap integer; global_cap integer; used integer; period date:=date_trunc('month',now() at time zone 'UTC')::date;
begin
if not exists(select 1 from public.company_members where company_id=workspace and user_id=actor) then return false; end if;
select p.ai_monthly_limit into cap from public.workspace_memberships m join public.membership_plans p on p.code=m.plan_code where m.company_id=workspace and (m.plan_code='free' or m.valid_until>now());
if coalesce(cap,0)<=0 then return false; end if;
perform pg_advisory_xact_lock(481920,2);
select monthly_request_limit into global_cap from public.ai_global_limits where singleton;
if coalesce(global_cap,0)<=0 or coalesce((select reserved_requests from public.ai_global_usage where month_start=period),0)>=global_cap then return false; end if;
insert into public.ai_usage_monthly as u(company_id,month_start,reserved_requests) values(workspace,period,1) on conflict(company_id,month_start) do update set reserved_requests=u.reserved_requests+1 where u.reserved_requests<cap returning reserved_requests into used;
if used is null then return false; end if;
insert into public.ai_global_usage as g(month_start,reserved_requests) values(period,1) on conflict(month_start) do update set reserved_requests=g.reserved_requests+1;
return true;
end $$;
revoke all on function public.reserve_ai_request(uuid,uuid) from public,anon,authenticated;
grant execute on function public.reserve_ai_request(uuid,uuid) to service_role;