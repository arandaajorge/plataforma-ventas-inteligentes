create table public.knowledge_entries (
id uuid primary key default gen_random_uuid(),
company_id uuid not null references public.companies(id) on delete cascade,
title text not null check(char_length(btrim(title)) between 1 and 150),
category text not null check(category in ('product','compensation','faq','policy','other')),
body text not null check(char_length(btrim(body)) between 1 and 20000),
source_url text check(source_url is null or (length(source_url)<=2048 and source_url ~ '^https://[^[:space:]]+$')),
status text not null default 'draft' check(status in ('draft','approved','archived')),
created_at timestamptz not null default now());
create index knowledge_company_idx on public.knowledge_entries(company_id,status);
alter table public.knowledge_entries enable row level security;
revoke all on public.knowledge_entries from anon,authenticated;
grant select,insert,update,delete on public.knowledge_entries to authenticated;
create policy knowledge_read on public.knowledge_entries for select to authenticated using (inf3x_private.has_company_role(company_id,array['owner','admin']) or (status='approved' and inf3x_private.has_company_role(company_id,array['seller'])));
create policy knowledge_manage on public.knowledge_entries for all to authenticated using (inf3x_private.has_company_role(company_id,array['owner','admin'])) with check (inf3x_private.has_company_role(company_id,array['owner','admin']));