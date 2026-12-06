create table public.connect_accounts (
 id uuid primary key default gen_random_uuid(),
 company_id uuid not null references public.companies(id) on delete cascade,
 channel text not null check(channel in ('whatsapp','messenger','instagram')),
 external_account_id text not null check(external_account_id ~ '^[0-9]{1,128}$'),
 verified_at timestamptz,
 enabled boolean not null default false,
 created_at timestamptz not null default now(),
 unique(channel,external_account_id),
 check(not enabled or verified_at is not null)
);
create index connect_accounts_company_idx on public.connect_accounts(company_id);
alter table public.connect_accounts enable row level security;
revoke all on public.connect_accounts from public,anon,authenticated,service_role;
grant select,insert on public.connect_accounts to service_role;
grant update(enabled,verified_at) on public.connect_accounts to service_role;
