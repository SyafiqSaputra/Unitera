create schema unitera_private;
create schema api;

revoke all on schema unitera_private from public, anon, authenticated, service_role;
revoke all on schema api from public, anon, authenticated, service_role;
grant usage on schema api to anon, authenticated;

-- PostgreSQL grants EXECUTE on new functions to PUBLIC globally by default.
-- A schema-level revoke alone cannot remove that default.
alter default privileges revoke execute on functions from public;
alter default privileges in schema unitera_private revoke all on tables from public, anon, authenticated, service_role;
alter default privileges in schema unitera_private revoke all on sequences from public, anon, authenticated, service_role;
alter default privileges in schema unitera_private revoke execute on functions from anon, authenticated, service_role;
alter default privileges in schema api revoke all on tables from public, anon, authenticated, service_role;
alter default privileges in schema api revoke all on sequences from public, anon, authenticated, service_role;
alter default privileges in schema api revoke execute on functions from anon, authenticated, service_role;

comment on schema unitera_private is 'Internal UNITERA data and functions outside the Data API.';
comment on schema api is 'UNITERA Data API surface. Grant execution explicitly for each approved RPC.';
