create function public.confirm_connect_duplicate(p_channel text,p_external_account_id text,p_event_id text,p_sender text,p_body text) returns boolean language sql stable security invoker set search_path='' as $$
select exists(select 1 from public.connect_accounts a join public.connect_inbound_messages m on m.account_id=a.id where a.channel=p_channel and a.external_account_id=p_external_account_id and a.enabled and a.verified_at is not null and m.event_id=p_event_id and m.external_sender_id=p_sender and m.body=p_body);
$$;
revoke all on function public.confirm_connect_duplicate(text,text,text,text,text) from public,anon,authenticated;
grant execute on function public.confirm_connect_duplicate(text,text,text,text,text) to service_role;