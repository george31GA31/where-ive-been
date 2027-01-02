-- Apply once as a single migration. No changes to traveller data or account permissions.
create schema herald_inbox;
revoke all on schema herald_inbox from public, anon, authenticated;
grant usage on schema herald_inbox to anon, authenticated;

create table herald_inbox.enquiries (
  reference uuid primary key default gen_random_uuid(),
  request_id uuid unique not null,
  received_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new','in_progress','closed')),
  trip text not null,
  destination text not null,
  preferred_dates text not null,
  travellers integer not null check (travellers between 1 and 30),
  budget_gbp_per_person text not null,
  name text not null,
  email text not null,
  requests text not null
);
alter table herald_inbox.enquiries enable row level security;
revoke all on herald_inbox.enquiries from public, anon, authenticated;
create index enquiries_recent on herald_inbox.enquiries(received_at);
create index enquiries_sender on herald_inbox.enquiries(lower(email),received_at);

create function herald_inbox.receive(payload jsonb)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  receipt uuid;
  id uuid;
  sender text := lower(btrim(payload->>'email'));
  prior herald_inbox.enquiries;
begin
  if payload is null or jsonb_typeof(payload) <> 'object' or pg_column_size(payload)>20000
    or not (payload ?& array['requestId','trip','destination','dates','travellers','budget','name','email','requests','consent'])
    or payload->'consent' is distinct from 'true'::jsonb
    or coalesce(payload->>'website','') <> ''
    or exists (select 1 from jsonb_each(payload) where key <> 'consent' and jsonb_typeof(value)<>'string')
    or payload->>'trip' not in ('custom','porto-cape-verde','malta-gozo','trinidad-tobago','porto-douro','boa-vista-sal')
    or payload->>'budget' not in ('under-500','500-999','1000-1999','2000-plus','flexible')
    or payload->>'travellers' !~ '^([1-9]|[12][0-9]|30)$'
    or char_length(sender) not between 5 and 254
    or sender !~ '^[^[:space:]@]+@[^[:space:]@.]+([.][^[:space:]@.]+)+$'
    or char_length(btrim(payload->>'name')) not between 2 and 100
    or char_length(btrim(payload->>'destination')) not between 2 and 120
    or char_length(btrim(payload->>'dates')) not between 3 and 100
    or concat(payload->>'name',sender,payload->>'destination',payload->>'dates') ~ '[[:cntrl:]]'
    or char_length(payload->>'requests')>1500
    or payload->>'requestId' !~ '^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$'
  then raise exception 'Invalid enquiry' using errcode='22023'; end if;
  id := (payload->>'requestId')::uuid;
  -- Serialize short submissions so concurrent retries cannot create duplicate records.
  perform pg_advisory_xact_lock(538912714);
  select * into prior from herald_inbox.enquiries where request_id=id;
  if found then
    if (prior.email,prior.name,prior.trip,prior.destination,prior.preferred_dates,prior.travellers,
        prior.budget_gbp_per_person,prior.requests) is distinct from
       (sender,btrim(payload->>'name'),payload->>'trip',btrim(payload->>'destination'),
        btrim(payload->>'dates'),(payload->>'travellers')::int,payload->>'budget',btrim(payload->>'requests'))
    then raise exception 'Invalid enquiry' using errcode='22023'; end if;
    return prior.reference;
  end if;
  if (select count(*) from herald_inbox.enquiries where lower(email)=sender and received_at>now()-interval '1 hour')>=5
    or (select count(*) from herald_inbox.enquiries where received_at>now()-interval '1 minute')>=60
  then raise exception 'Try again later' using errcode='PT429'; end if;
  insert into herald_inbox.enquiries(request_id,trip,destination,preferred_dates,travellers,budget_gbp_per_person,name,email,requests)
    values(id,payload->>'trip',btrim(payload->>'destination'),btrim(payload->>'dates'),
      (payload->>'travellers')::int,payload->>'budget',btrim(payload->>'name'),sender,btrim(payload->>'requests'))
    returning reference into receipt;
  return receipt;
end $$;
revoke all on function herald_inbox.receive(jsonb) from public, anon, authenticated;
grant execute on function herald_inbox.receive(jsonb) to anon, authenticated;
create function public.submit_herald_enquiry(payload jsonb)
returns uuid language sql security invoker set search_path='' as $$
  select herald_inbox.receive(payload)
$$;
revoke all on function public.submit_herald_enquiry(jsonb) from public;
grant execute on function public.submit_herald_enquiry(jsonb) to anon, authenticated;
notify pgrst, 'reload schema';
