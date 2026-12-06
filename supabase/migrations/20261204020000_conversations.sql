create table public.conversations (
id uuid primary key default gen_random_uuid(), lead_id uuid not null references public.leads(id) on delete cascade,
channel text not null check(channel in ('web','whatsapp','facebook','instagram','manual')),
state text not null default 'open' check(state in ('open','human_review','closed')),
created_at timestamptz not null default now());
create index conversations_lead_idx on public.conversations(lead_id);
create table public.conversation_messages (
id uuid primary key default gen_random_uuid(), conversation_id uuid not null references public.conversations(id) on delete cascade,
author text not null check(author in ('prospect','human','assistant')),
body text not null check(char_length(btrim(body)) between 1 and 12000),
external_id text, created_at timestamptz not null default now(),
unique(conversation_id,external_id));
create index conversation_messages_order_idx on public.conversation_messages(conversation_id,created_at);
alter table public.conversations enable row level security;
alter table public.conversation_messages enable row level security;
revoke all on public.conversations,public.conversation_messages from anon,authenticated;
grant select,insert on public.conversations,public.conversation_messages to authenticated;
grant update(state) on public.conversations to authenticated;
create policy conversation_read on public.conversations for select to authenticated using (exists(select 1 from public.leads l where l.id=lead_id));
create policy conversation_create on public.conversations for insert to authenticated with check (channel='manual' and exists(select 1 from public.leads l where l.id=lead_id));
create policy conversation_update on public.conversations for update to authenticated using (exists(select 1 from public.leads l where l.id=lead_id)) with check (exists(select 1 from public.leads l where l.id=lead_id));
create policy message_read on public.conversation_messages for select to authenticated using (exists(select 1 from public.conversations c where c.id=conversation_id));
create policy message_manual on public.conversation_messages for insert to authenticated with check (author='human' and external_id is null and exists(select 1 from public.conversations c where c.id=conversation_id and c.channel='manual' and c.state<>'closed'));