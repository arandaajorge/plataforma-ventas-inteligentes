begin;
create schema if not exists inf3x_private;
revoke all on schema inf3x_private from public;
grant usage on schema inf3x_private to authenticated, anon;
alter function public.has_company_role(uuid,text[]) set schema inf3x_private;
revoke all on function inf3x_private.has_company_role(uuid,text[]) from public;
grant execute on function inf3x_private.has_company_role(uuid,text[]) to authenticated, anon;
alter policy members_update on public.company_members using (inf3x_private.has_company_role(company_id,array['owner'])) with check (inf3x_private.has_company_role(company_id,array['owner']));
alter policy members_delete on public.company_members using (role <> 'owner' and inf3x_private.has_company_role(company_id,array['owner']));
create policy "Inf3x consultar fotografias propias" on storage.objects for select to authenticated using (bucket_id='product-images' and (storage.foldername(name))[1] in (select cm.company_id::text from public.company_members cm where cm.user_id=(select auth.uid()) and cm.role in ('owner','admin')));
create table public.partner_profiles (
 id uuid primary key default gen_random_uuid(),
 company_id uuid not null,
 user_id uuid not null,
 display_name text not null check (char_length(btrim(display_name)) between 1 and 150),
 purchase_url text check (purchase_url is null or (length(purchase_url)<=2048 and purchase_url ~ '^https://[^[:space:]]+$')),
 recruitment_url text check (recruitment_url is null or (length(recruitment_url)<=2048 and recruitment_url ~ '^https://[^[:space:]]+$')),
 created_at timestamptz not null default now(),
 unique(company_id,user_id),
 foreign key(company_id,user_id) references public.company_members(company_id,user_id) on delete cascade
);
alter table public.partner_profiles enable row level security;
revoke all on public.partner_profiles from anon, authenticated;
grant select,insert,update,delete on public.partner_profiles to authenticated;
create policy partner_read on public.partner_profiles for select to authenticated using ((user_id=(select auth.uid()) and inf3x_private.has_company_role(company_id,array['owner','admin','seller'])) or inf3x_private.has_company_role(company_id,array['owner','admin']));
create policy partner_insert on public.partner_profiles for insert to authenticated with check (user_id=(select auth.uid()) and inf3x_private.has_company_role(company_id,array['owner','admin','seller']));
create policy partner_update on public.partner_profiles for update to authenticated using (user_id=(select auth.uid()) and inf3x_private.has_company_role(company_id,array['owner','admin','seller'])) with check (user_id=(select auth.uid()) and inf3x_private.has_company_role(company_id,array['owner','admin','seller']));
create policy partner_delete on public.partner_profiles for delete to authenticated using (user_id=(select auth.uid()) and inf3x_private.has_company_role(company_id,array['owner','admin','seller']));
commit;