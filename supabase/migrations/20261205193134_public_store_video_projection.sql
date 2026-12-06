create or replace function inf3x_private.get_public_store_videos(p_slug text)
returns table(title text,category text,url text,"position" integer,published boolean)
language sql stable security definer set search_path='' as $$
select v.title,v.category,v.url,v.position,v.published
from public.storefronts s
join public.company_members m on m.company_id=s.company_id and m.role='owner'
join public.distributor_videos v on v.user_id=m.user_id
where s.slug=p_slug and s.published and v.published
and (select count(*) from public.company_members x where x.company_id=s.company_id and x.role='owner')=1
order by v.position,v.id limit 100
$$;
revoke all on function inf3x_private.get_public_store_videos(text) from public,anon,authenticated;
grant execute on function inf3x_private.get_public_store_videos(text) to anon,authenticated;
create or replace function public.get_public_store_videos(p_slug text)
returns table(title text,category text,url text,"position" integer,published boolean)
language sql stable security invoker set search_path='' as $$
select * from inf3x_private.get_public_store_videos(p_slug)
$$;
revoke all on function public.get_public_store_videos(text) from public,anon,authenticated;
grant execute on function public.get_public_store_videos(text) to anon,authenticated;
