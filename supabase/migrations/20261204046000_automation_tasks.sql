create table public.automation_tasks (
lead_id uuid not null references public.leads(id) on delete cascade,
kind text not null check(kind in ('overdue','new_unscheduled','presentation_unscheduled')),
created_at timestamptz not null default now(),
primary key(lead_id,kind)
);
alter table public.automation_tasks enable row level security;
revoke all on public.automation_tasks from public,anon,authenticated;
grant select on public.automation_tasks to authenticated;
create policy automation_tasks_read on public.automation_tasks for select to authenticated using(exists(select 1 from public.leads l where l.id=lead_id and l.consent_at is not null and l.opted_out_at is null and l.stage not in ('closed','converted') and ((kind='overdue' and l.follow_up_at<=now()) or (kind='new_unscheduled' and l.stage='new' and l.follow_up_at is null) or (kind='presentation_unscheduled' and l.stage in ('presented','referred') and l.follow_up_at is null))));
create function inf3x_private.refresh_automation_tasks() returns integer language plpgsql security invoker set search_path='' as $$
declare added integer;
begin
if not pg_try_advisory_xact_lock(481920,1) then return 0; end if;
delete from public.automation_tasks t where not exists(select 1 from public.leads l where l.id=t.lead_id and l.consent_at is not null and l.opted_out_at is null and l.stage not in ('closed','converted') and ((t.kind='overdue' and l.follow_up_at<=now()) or (t.kind='new_unscheduled' and l.stage='new' and l.follow_up_at is null) or (t.kind='presentation_unscheduled' and l.stage in ('presented','referred') and l.follow_up_at is null)));
insert into public.automation_tasks(lead_id,kind)
select l.id,case when l.follow_up_at<=now() then 'overdue' when l.stage='new' then 'new_unscheduled' else 'presentation_unscheduled' end
from public.leads l where l.consent_at is not null and l.opted_out_at is null and l.stage not in ('closed','converted') and (l.follow_up_at<=now() or (l.follow_up_at is null and l.stage in ('new','presented','referred')))
on conflict do nothing;
get diagnostics added=row_count;
return added;
end $$;
revoke all on function inf3x_private.refresh_automation_tasks() from public,anon,authenticated;
select cron.schedule('sharkzen-automation-refresh','*/15 * * * *','select inf3x_private.refresh_automation_tasks();');