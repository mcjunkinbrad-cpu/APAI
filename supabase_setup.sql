-- Run in the existing APAI Supabase project's SQL editor after reviewing permissions.
-- Each inspector can access their own inspections. Shared staff access needs an approved team policy.
create table if not exists public.inspectai_inspections (
 id uuid primary key, owner_id uuid not null references auth.users(id),
 revision bigint not null default 1, payload jsonb not null,
 updated_at timestamptz not null default now()
);
alter table public.inspectai_inspections enable row level security;
revoke all on public.inspectai_inspections from anon;
grant select on public.inspectai_inspections to authenticated;
create policy "inspectai_owner_read" on public.inspectai_inspections for select to authenticated using (owner_id=(select auth.uid()));
create or replace function public.inspectai_commit(p_id uuid,p_revision bigint,p_payload jsonb)
returns bigint language plpgsql security definer set search_path = public as $$
declare n bigint;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 if p_revision=0 then
  insert into public.inspectai_inspections(id,owner_id,revision,payload)
  values(p_id,auth.uid(),1,p_payload) on conflict do nothing;
  if not found then raise exception 'Inspection already exists'; end if;
  return 1;
 end if;
 update public.inspectai_inspections set payload=p_payload,revision=revision+1,updated_at=now()
 where id=p_id and owner_id=auth.uid() and revision=p_revision returning revision into n;
 if n is null then raise exception 'Revision conflict or no access'; end if;
 return n;
end $$;
revoke all on function public.inspectai_commit(uuid,bigint,jsonb) from public,anon;
grant execute on function public.inspectai_commit(uuid,bigint,jsonb) to authenticated;
