create table public.automation_history (
id uuid primary key default gen_random_uuid(),
lead_id uuid not null references public.leads(id) on delete cascade,
kind text not null check(kind in ('overdue','new_unscheduled','presentation_unscheduled')),
event text not null check(event in ('generated','no_longer_eligible')),
occurred_at timestamptz not null default now()
);
create index automation_history_lead_time_idx on public.automation_history(lead_id,occurred_at desc);
create index automation_history_time_idx on public.automation_history(occurred_at);
alter table public.automation_history enable row level security;
revoke all on public.automation_history from public,anon,authenticated;
grant select on public.automation_history to authenticated;
create policy automation_history_read on public.automation_history for select to authenticated using(exists(select 1 from public.leads l where l.id=automation_history.lead_id));
create or replace function inf3x_private.refresh_automation_tasks() returns integer language plpgsql security invoker set search_path='' as $$
declare added integer;
begin
if not pg_try_advisory_xact_lock(481920,1) then return 0; end if;
with removed as (delete from public.automation_tasks t where not exists(select 1 from public.eligible_automation_tasks e where e.lead_id=t.lead_id and e.kind=t.kind) returning lead_id,kind)
insert into public.automation_history(lead_id,kind,event) select lead_id,kind,'no_longer_eligible' from removed;
with created as (insert into public.automation_tasks(lead_id,kind) select lead_id,kind from public.eligible_automation_tasks on conflict do nothing returning lead_id,kind)
insert into public.automation_history(lead_id,kind,event) select lead_id,kind,'generated' from created;
get diagnostics added=row_count;
return added;
end $$;
revoke all on function inf3x_private.refresh_automation_tasks() from public,anon,authenticated;
select cron.schedule('sharkzen-automation-history-retention','37 9 * * *',$job$delete from public.automation_history where occurred_at<now()-interval '90 days';$job$);