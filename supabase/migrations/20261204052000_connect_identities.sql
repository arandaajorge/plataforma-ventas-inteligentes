alter table public.connect_accounts add constraint connect_accounts_company_id_unique unique(company_id,id);
alter table public.leads add constraint leads_company_id_unique unique(company_id,id);
create table public.connect_identities (
 company_id uuid not null,
 account_id uuid not null,
 external_sender_id text not null check(length(external_sender_id) between 1 and 256),
 lead_id uuid not null,
 created_at timestamptz not null default now(),
 primary key(account_id,external_sender_id),
 foreign key(company_id,account_id) references public.connect_accounts(company_id,id) on delete cascade,
 foreign key(company_id,lead_id) references public.leads(company_id,id) on delete cascade
);
create index connect_identities_lead_idx on public.connect_identities(company_id,lead_id);
create index connect_identities_account_idx on public.connect_identities(company_id,account_id);
alter table public.connect_identities enable row level security;
revoke all on public.connect_identities from public,anon,authenticated,service_role;
grant select,insert on public.connect_identities to service_role;
