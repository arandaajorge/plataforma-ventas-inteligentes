-- Candidate schema, not deployed. Review public profile linkage separately.
begin;
create table public.distributor_videos (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references public.distributor_profiles(user_id) on delete cascade,
 title text not null check (length(btrim(title)) between 1 and 120),
 category text not null check (category in ('company','personal')),
 url text not null check (length(url)<=512 and (url ~ '^https://www[.]youtube[.]com/(watch[?]v=|shorts/)[A-Za-z0-9_-]{11}$' or url ~ '^https://www[.]tiktok[.]com/@[A-Za-z0-9_.]+/video/[0-9]{10,25}$')),
 position integer not null default 0 check(position between 0 and 999),
 published boolean not null default false,
 created_at timestamptz not null default now(),
 unique(user_id,url)
);
create index distributor_videos_order on public.distributor_videos(user_id,position,id);
alter table public.distributor_videos enable row level security;
revoke all on public.distributor_videos from public,anon,authenticated;
grant select,insert,delete on public.distributor_videos to authenticated;
grant update(title,category,url,position,published) on public.distributor_videos to authenticated;
create policy own_video_read on public.distributor_videos for select to authenticated using ((select auth.uid())=user_id);
create policy own_video_insert on public.distributor_videos for insert to authenticated with check ((select auth.uid())=user_id);
create policy own_video_update on public.distributor_videos for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy own_video_delete on public.distributor_videos for delete to authenticated using ((select auth.uid())=user_id);
do $$ begin
if has_table_privilege('anon','public.distributor_videos','SELECT') or has_column_privilege('authenticated','public.distributor_videos','user_id','UPDATE') then raise exception 'Unexpected permission'; end if;
end $$;
rollback;
