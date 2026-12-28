-- REVIEW REQUIRED. Supabase Cloud only; this file is not applied automatically.
begin;
create table public.game_saves (
 user_id uuid not null references auth.users(id) on delete cascade,
 slot text not null check (slot = 'main'),
 revision bigint not null check (revision > 0 and revision <= 9007199254740991),
 schema_version integer not null check (schema_version = 1),
 state jsonb not null check (jsonb_typeof(state) = 'object'),
 updated_at timestamptz not null default now(),
 primary key (user_id,slot)
);
create table public.save_versions (
 user_id uuid not null references auth.users(id) on delete cascade,
 slot text not null check (slot = 'main'),
 revision bigint not null,
 schema_version integer not null check (schema_version = 1),
 state jsonb not null,
 updated_at timestamptz not null default now(),
 primary key(user_id,slot,revision)
);
create table public.save_operations (
 user_id uuid not null references auth.users(id) on delete cascade,
 operation_id uuid not null,
 slot text not null,
 expected_revision bigint not null,
 revision bigint not null,
 primary key(user_id,operation_id),
 foreign key(user_id,slot,revision) references public.save_versions(user_id,slot,revision)
);
alter table public.game_saves enable row level security;
alter table public.save_versions enable row level security;
alter table public.save_operations enable row level security;
revoke all on public.game_saves, public.save_versions, public.save_operations from anon, authenticated;
grant select on public.game_saves, public.save_versions to authenticated;
create policy game_saves_owner_read on public.game_saves for select to authenticated using ((select auth.uid()) = user_id);
create policy save_versions_owner_read on public.save_versions for select to authenticated using ((select auth.uid()) = user_id);
-- No direct client insert/update/delete policies. Writes pass through the bounded RPC.
create function public.commit_game_save(p_slot text,p_expected_revision bigint,p_operation_id uuid,p_state jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 actor uuid := auth.uid();
 current_revision bigint;
 next_revision bigint;
 previous_op public.save_operations%rowtype;
 previous_state jsonb;
 entry jsonb;
 total numeric := 0;
 entry_amount numeric;
begin
 if actor is null then raise exception 'Authentication required' using errcode='42501'; end if;
 if p_slot is distinct from 'main' or p_expected_revision is null or p_expected_revision < 0 or p_expected_revision >= 9007199254740991 or p_operation_id is null then raise exception 'Invalid save request'; end if;
 if p_state is null or jsonb_typeof(p_state) <> 'object' or octet_length(p_state::text)>2000000 or p_state->>'schemaVersion' is distinct from '1' then raise exception 'Invalid save schema'; end if;
 if jsonb_typeof(p_state->'ledger') is distinct from 'array' or jsonb_array_length(p_state->'ledger')>10000 then raise exception 'Invalid ledger'; end if;
 if jsonb_typeof(p_state->'balance') is distinct from 'number' or (p_state->>'balance')::numeric < 0 or (p_state->>'balance')::numeric > 1000000000 or trunc((p_state->>'balance')::numeric) <> (p_state->>'balance')::numeric then raise exception 'Invalid balance'; end if;
 for entry in select value from jsonb_array_elements(p_state->'ledger') loop
  if jsonb_typeof(entry->'id') is distinct from 'string' or length(entry->>'id') not between 1 and 200 or jsonb_typeof(entry->'amount') is distinct from 'number' then raise exception 'Invalid transaction'; end if;
  entry_amount := (entry->>'amount')::numeric;
  if abs(entry_amount)>1000000000 or trunc(entry_amount)<>entry_amount then raise exception 'Invalid money'; end if;
  total := total + entry_amount;
 end loop;
 if total<>(p_state->>'balance')::numeric or (select count(*)<>count(distinct value->>'id') from jsonb_array_elements(p_state->'ledger')) then raise exception 'Ledger invariant failed'; end if;
 if jsonb_typeof(p_state->'food') is distinct from 'number' or (p_state->>'food')::numeric not between 0 and 99 or trunc((p_state->>'food')::numeric)<>(p_state->>'food')::numeric then raise exception 'Invalid inventory'; end if;
 -- Serialize ALL operations for one owner+slot, including the first insert.
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(actor::text || ':' || p_slot,0));
 select * into previous_op from public.save_operations where user_id=actor and operation_id=p_operation_id;
 if found then
  select state into previous_state from public.save_versions where user_id=actor and slot=previous_op.slot and revision=previous_op.revision;
  if previous_op.slot<>p_slot or previous_op.expected_revision<>p_expected_revision or previous_state<>p_state then raise exception 'Operation ID reused with different payload'; end if;
  return jsonb_build_object('status','saved','revision',previous_op.revision);
 end if;
 select revision into current_revision from public.game_saves where user_id=actor and slot=p_slot;
 current_revision := coalesce(current_revision,0);
 if current_revision<>p_expected_revision then return jsonb_build_object('status','conflict','revision',current_revision); end if;
 next_revision := current_revision + 1;
 insert into public.game_saves(user_id,slot,revision,schema_version,state) values(actor,p_slot,next_revision,1,p_state)
 on conflict(user_id,slot) do update set revision=excluded.revision,state=excluded.state,updated_at=now();
 insert into public.save_versions(user_id,slot,revision,schema_version,state) values(actor,p_slot,next_revision,1,p_state);
 insert into public.save_operations(user_id,operation_id,slot,expected_revision,revision) values(actor,p_operation_id,p_slot,p_expected_revision,next_revision);
 return jsonb_build_object('status','saved','revision',next_revision);
end $$;
revoke all on function public.commit_game_save(text,bigint,uuid,jsonb) from public, anon;
grant execute on function public.commit_game_save(text,bigint,uuid,jsonb) to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('save-recovery','save-recovery',false,2000000,array['application/json'])
on conflict(id) do nothing;
create policy recovery_owner_read on storage.objects for select to authenticated using (bucket_id='save-recovery' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy recovery_owner_insert on storage.objects for insert to authenticated with check (bucket_id='save-recovery' and (storage.foldername(name))[1]=(select auth.uid())::text);
-- Append-only recovery objects. No public bucket, overwrite, update or deletion policy.
commit;
