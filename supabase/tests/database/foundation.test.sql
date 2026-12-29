begin;

create extension if not exists pgtap with schema extensions;
set local search_path = extensions, pg_catalog;

select plan(11);

select has_schema('unitera_private', 'Internal schema exists');
select has_schema('api', 'Allowlisted API schema exists');
select ok(not has_schema_privilege('anon', 'unitera_private', 'USAGE'), 'Anonymous has no internal schema access');
select ok(not has_schema_privilege('authenticated', 'unitera_private', 'USAGE'), 'Authenticated has no internal schema access');
select ok(not has_schema_privilege('service_role', 'unitera_private', 'USAGE'), 'Service role has no internal schema access');
select ok(has_schema_privilege('anon', 'api', 'USAGE'), 'Anonymous can resolve explicitly exposed API objects');
select ok(has_schema_privilege('authenticated', 'api', 'USAGE'), 'Authenticated can resolve explicitly exposed API objects');

-- These fixtures exist only inside the test transaction.
create table unitera_private.foundation_fixture (id integer generated always as identity);
create table api.foundation_fixture (id integer);
create function api.foundation_fixture_function() returns integer
language sql security invoker as 'select 1';

select ok(not has_table_privilege('anon', 'unitera_private.foundation_fixture', 'SELECT'), 'Internal tables have no anonymous read grant');
select ok(not has_table_privilege('authenticated', 'api.foundation_fixture', 'SELECT'), 'API tables have no automatic authenticated read grant');
select ok(not has_function_privilege('anon', 'api.foundation_fixture_function()', 'EXECUTE'), 'New API functions cannot be called anonymously without a grant');
select ok(not has_function_privilege('authenticated', 'api.foundation_fixture_function()', 'EXECUTE'), 'New API functions cannot be called by authenticated users without a grant');

select * from finish();
rollback;
