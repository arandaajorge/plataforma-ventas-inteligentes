create table public.promotions (
id uuid primary key default gen_random_uuid(), company_id uuid not null references public.companies(id) on delete cascade,
title text not null check(char_length(btrim(title)) between 1 and 150),
description text not null default '', starts_at timestamptz not null default now(), ends_at timestamptz,
active boolean not null default false, created_at timestamptz not null default now(),
check(ends_at is null or ends_at > starts_at));
alter table public.promotions enable row level security;
revoke all on public.promotions from anon, authenticated;
grant select,insert,update,delete on public.promotions to authenticated;
create policy promotions_read on public.promotions for select to authenticated using (inf3x_private.has_company_role(company_id,array['owner','admin','seller']));
create policy promotions_write on public.promotions for all to authenticated using (inf3x_private.has_company_role(company_id,array['owner','admin'])) with check (inf3x_private.has_company_role(company_id,array['owner','admin']));
create table public.leads (
id uuid primary key default gen_random_uuid(), company_id uuid not null, assigned_user_id uuid not null,
display_name text not null check(char_length(btrim(display_name)) between 1 and 150),
contact text, source text not null default 'manual',
intent text not null default 'undecided' check(intent in ('purchase','recruitment','undecided')),
stage text not null default 'new' check(stage in ('new','qualified','presented','referred','converted','closed')),
consent_at timestamptz, opted_out_at timestamptz, follow_up_at timestamptz, notes text,
created_at timestamptz not null default now(),
foreign key(company_id,assigned_user_id) references public.company_members(company_id,user_id) on delete restrict);
create index leads_company_assignee_idx on public.leads(company_id,assigned_user_id);
alter table public.leads enable row level security;
revoke all on public.leads from anon,authenticated;
grant select,insert,update,delete on public.leads to authenticated;
create policy leads_read on public.leads for select to authenticated using (inf3x_private.has_company_role(company_id,array['owner','admin']) or (assigned_user_id=(select auth.uid()) and inf3x_private.has_company_role(company_id,array['seller'])));
create policy leads_insert on public.leads for insert to authenticated with check (inf3x_private.has_company_role(company_id,array['owner','admin']) or (assigned_user_id=(select auth.uid()) and inf3x_private.has_company_role(company_id,array['seller'])));
create policy leads_update on public.leads for update to authenticated using (inf3x_private.has_company_role(company_id,array['owner','admin']) or (assigned_user_id=(select auth.uid()) and inf3x_private.has_company_role(company_id,array['seller']))) with check (inf3x_private.has_company_role(company_id,array['owner','admin']) or (assigned_user_id=(select auth.uid()) and inf3x_private.has_company_role(company_id,array['seller'])));
create policy leads_delete on public.leads for delete to authenticated using (inf3x_private.has_company_role(company_id,array['owner','admin']));