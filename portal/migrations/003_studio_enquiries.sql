create table public.studio_enquiries (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 email text not null,
 brief text not null,
 handled boolean not null default false
);
create index studio_enquiries_recent on public.studio_enquiries(created_at desc);
alter table public.studio_enquiries enable row level security;
revoke all on public.studio_enquiries from public,anon,authenticated;
grant select,update(handled) on public.studio_enquiries to authenticated;
create policy "Verified admin reads inbox" on public.studio_enquiries for select to authenticated
 using ((select private.portal_admin()) and (select auth.jwt()->>'aal')='aal2');
create policy "Verified admin triages inbox" on public.studio_enquiries for update to authenticated
 using ((select private.portal_admin()) and (select auth.jwt()->>'aal')='aal2')
 with check ((select private.portal_admin()) and (select auth.jwt()->>'aal')='aal2');

-- Write only. Never return a row or reveal whether an email is in the inbox.
create function public.submit_studio_enquiry(reply text, message text)
returns boolean language plpgsql security definer set search_path='' as $$
declare address text := lower(btrim(reply));
begin
 if address is null or length(address)>254 or address !~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'
    or message is null or length(btrim(message)) not between 1 and 3200 then
    raise exception 'Check email and project details';
 end if;
 perform pg_advisory_xact_lock(6438020301);
 if (select count(*) from public.studio_enquiries where created_at>now()-interval '10 minutes')>=60 then
    raise exception 'Please try again later';
 end if;
 if exists(select from public.studio_enquiries where created_at>now()-interval '10 minutes' and email=address and brief=message)
    then return true; end if;
 if (select count(*) from public.studio_enquiries where created_at>now()-interval '10 minutes' and email=address)>=4 then
    raise exception 'Please try again later';
 end if;
 insert into public.studio_enquiries(email,brief) values(address,message);
 return true;
end $$;
revoke all on function public.submit_studio_enquiry(text,text) from public,anon,authenticated;
grant execute on function public.submit_studio_enquiry(text,text) to anon;
