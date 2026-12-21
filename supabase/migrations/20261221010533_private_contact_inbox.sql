begin;

create table public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 100),
  contact text not null check (char_length(contact) between 5 and 254),
  topic text not null check (topic in ('vehiculos','academia','subastas','cuenta','otro')),
  message text not null check (char_length(message) between 5 and 1500),
  vehicle_slug text check (vehicle_slug is null or (topic = 'vehiculos' and vehicle_slug ~ '^[a-z0-9-]{1,100}$'))
);
alter table public.contact_inquiries enable row level security;
revoke all on table public.contact_inquiries from public, anon, authenticated, service_role;
grant select, insert on table public.contact_inquiries to service_role;
create index contact_inquiries_created_at_idx on public.contact_inquiries (created_at desc);
create index contact_inquiries_contact_created_idx on public.contact_inquiries ((lower(contact)), created_at desc);

-- Service path only; no direct API access for public or signed-in users.
-- Serialize the small inbox's intake gate so concurrent requests cannot evade caps.
create function public.submit_contact_inquiry(
  p_name text, p_contact text, p_topic text, p_message text, p_vehicle_slug text default null
) returns text
language plpgsql security invoker set search_path = ''
as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(351517641, 1);
  if exists (
    select 1 from public.contact_inquiries
    where lower(contact) = lower(p_contact) and topic = p_topic and message = p_message
      and vehicle_slug is not distinct from p_vehicle_slug
      and created_at >= now() - interval '2 minutes'
  ) then return 'duplicate'; end if;
  if (select count(*) from public.contact_inquiries where created_at >= now() - interval '1 hour') >= 200
    or (select count(*) from public.contact_inquiries where lower(contact) = lower(p_contact)
        and created_at >= now() - interval '1 hour') >= 5
  then return 'limited'; end if;
  insert into public.contact_inquiries(name, contact, topic, message, vehicle_slug)
  values (p_name, p_contact, p_topic, p_message, p_vehicle_slug);
  return 'saved';
end;
$$;
revoke all on function public.submit_contact_inquiry(text,text,text,text,text) from public, anon, authenticated, service_role;
grant execute on function public.submit_contact_inquiry(text,text,text,text,text) to service_role;

commit;
