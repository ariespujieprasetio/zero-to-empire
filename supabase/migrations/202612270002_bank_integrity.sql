-- REVIEW BEFORE APPLYING. Additive protection for the Phase 1 virtual bank.
-- No reset, deletion or rewrite of existing progress. NOT VALID preserves old rows;
-- new inserts/updates are checked. Validate existing rows separately after review.
begin;
create function public.valid_game_bank_ledger(payload jsonb)
returns boolean language plpgsql immutable set search_path = '' as $$
declare entry jsonb; amount numeric; savings numeric := 0;
begin
 if jsonb_typeof(payload->'ledger') is distinct from 'array' then return false; end if;
 for entry in select value from jsonb_array_elements(payload->'ledger') loop
  if entry->>'reason' in ('deposit','withdraw') then
   if jsonb_typeof(entry->'amount') is distinct from 'number' then return false; end if;
   amount := (entry->>'amount')::numeric;
   if trunc(amount) <> amount or abs(amount)>1000000000 then return false; end if;
   if (entry->>'reason'='deposit' and amount>=0) or (entry->>'reason'='withdraw' and amount<=0) then return false; end if;
   savings := savings - amount;
   if savings<0 or savings>1000000000 then return false; end if;
  end if;
 end loop;
 return true;
end $$;
revoke all on function public.valid_game_bank_ledger(jsonb) from public, anon, authenticated;
alter table public.game_saves add constraint game_bank_ledger_valid
 check (public.valid_game_bank_ledger(state)) not valid;
alter table public.save_versions add constraint history_bank_ledger_valid
 check (public.valid_game_bank_ledger(state)) not valid;
commit;
