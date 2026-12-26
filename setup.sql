-- ReLoop database. Paste all of this into the Supabase SQL Editor and run it once.
create table public.handover_requests (
  id text primary key check (id ~ '^RL-[0-9A-F]{6}$'),
  device_type text not null check (device_type in ('Phone', 'Laptop')),
  age_years int not null check (age_years between 0 and 30),
  condition text not null check (condition in ('working', 'partly', 'dead')),
  faults text[] not null default '{}'
    check (faults <@ array['screen', 'battery', 'charging', 'water', 'board']),
  choice text not null check (choice in ('repair', 'reuse', 'recycle')),
  listing_id text not null,
  checklist_done boolean not null check (checklist_done),
  status text not null default 'requested'
    check (status in ('requested', 'accepted', 'declined', 'handed_over')),
  created_at timestamptz not null default now(),
  -- only listings that pass the check, and only for their own service
  check ((choice, listing_id) in (('repair', 'fix-1'), ('reuse', 'use-1'), ('recycle', 'rec-1')))
);

-- A request can only move forward in this order.
create function public.check_status_change() returns trigger language plpgsql as $$
begin
  if (old.status = 'requested' and new.status in ('accepted', 'declined'))
     or (old.status = 'accepted' and new.status = 'handed_over') then
    return new;
  end if;
  raise exception 'Status cannot change from % to %', old.status, new.status;
end $$;

create trigger status_order before update on public.handover_requests
  for each row execute function public.check_status_change();

-- Visitors may read, add new requests and change only the status. No deleting.
alter table public.handover_requests enable row level security;
revoke all on public.handover_requests from anon, authenticated;
grant select on public.handover_requests to anon;
grant insert (id, device_type, age_years, condition, faults, choice, listing_id, checklist_done, status)
  on public.handover_requests to anon;
grant update (status) on public.handover_requests to anon;

create policy "read all" on public.handover_requests for select to anon using (true);
create policy "add new" on public.handover_requests for insert to anon with check (status = 'requested');
create policy "change status" on public.handover_requests for update to anon using (true) with check (true);
