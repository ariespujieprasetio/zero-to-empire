-- READ ONLY: run in Supabase SQL Editor. No player rows, tokens or passwords.
-- A passing structural check is NOT proof of live two-account isolation.
-- NOT VALID bank constraints still protect new writes; old rows are not certified.
with expected_tables(name) as (
 values ('game_saves'), ('save_versions'), ('save_operations')
), table_checks as (
 select 'table:' || e.name as check_name,
 coalesce(c.relrowsecurity, false)
 and not coalesce(has_table_privilege('anon', c.oid, 'SELECT'), true)
 and not coalesce(has_table_privilege('authenticated', c.oid, 'INSERT,UPDATE,DELETE'), true) as passed,
 jsonb_build_object('present', c.oid is not null, 'rls', c.relrowsecurity,
 'authenticated_select', has_table_privilege('authenticated', c.oid, 'SELECT')) as details
 from expected_tables e left join pg_class c on c.oid=to_regclass('public.' || e.name)
), expected_constraints(table_name, constraint_name) as (
 values ('game_saves','game_bank_ledger_valid'), ('save_versions','history_bank_ledger_valid')
), bank_checks as (
 select 'bank:' || e.table_name as check_name,
 coalesce(c.contype='c' and pg_get_constraintdef(c.oid) like '%valid_game_bank_ledger(state)%', false) as passed,
 jsonb_build_object('present', c.oid is not null, 'historical_rows_validated', c.convalidated,
 'definition', pg_get_constraintdef(c.oid)) as details
 from expected_constraints e left join pg_constraint c
 on c.conrelid=to_regclass('public.' || e.table_name) and c.conname=e.constraint_name
), rpc_check as (
 select 'rpc:commit_game_save' as check_name,
 coalesce(p.prosecdef and 'search_path=""'=any(p.proconfig)
 and has_function_privilege('authenticated',p.oid,'EXECUTE')
 and not has_function_privilege('anon',p.oid,'EXECUTE'),false) as passed,
 jsonb_build_object('present',p.oid is not null,'security_definer',p.prosecdef,'config',p.proconfig) as details
 from (values (1)) v(dummy) left join pg_proc p
 on p.oid=to_regprocedure('public.commit_game_save(text,bigint,uuid,jsonb)')
), bucket_check as (
 select 'storage:save-recovery' as check_name,
 coalesce(not b.public and b.file_size_limit=2000000
 and b.allowed_mime_types=array['application/json']::text[],false) as passed,
 jsonb_build_object('present',b.id is not null,'public',b.public,'size_limit',b.file_size_limit,'mime_types',b.allowed_mime_types) as details
 from (values (1)) v(dummy) left join storage.buckets b on b.id='save-recovery'
)
select * from table_checks union all select * from bank_checks
union all select * from rpc_check union all select * from bucket_check
order by check_name;

-- Review ALL applicable policy expressions and roles. Extra permissive policies
-- can defeat expected isolation even when the checks above pass.
select schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
from pg_policies
where (schemaname='public' and tablename in ('game_saves','save_versions','save_operations'))
or (schemaname='storage' and tablename='objects')
order by schemaname, tablename, policyname;
