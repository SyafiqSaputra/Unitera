begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, pg_catalog;
select plan(5);

update unitera_private.events set status='COMPLETED' where status in ('PUBLISHED','ONGOING');
insert into unitera_private.events(id,slug,name,location,timezone,capacity,starts_at,ends_at,
  registration_opens_at,registration_closes_at,terms,status)
values ('50000000-0000-4000-8000-000000000001','campaign-state-test','Acara uji','Lokasi uji','Asia/Jakarta',10,
  now()+interval '4 hours',now()+interval '5 hours',now()+interval '1 hour',now()+interval '2 hours','Ketentuan uji','DRAFT');

set local role anon;
select is(api.get_public_event('campaign-state-test'),null::jsonb,'Draft event remains private');
reset role;
update unitera_private.events set status='PUBLISHED' where slug='campaign-state-test';
set local role anon;
select is(api.get_public_event('campaign-state-test')->>'registrationPhase','UPCOMING','Published event can announce registration before opening');
reset role;
update unitera_private.events set registration_opens_at=now()-interval '1 hour' where slug='campaign-state-test';
set local role anon;
select ok(api.get_public_event('campaign-state-test') @> '{"registrationPhase":"OPEN","registrationOpen":true}',
  'Public phase and legacy registration flag agree when open');
reset role;
update unitera_private.events set registration_closed=true where slug='campaign-state-test';
set local role anon;
select ok(api.get_public_event('campaign-state-test') @> '{"registrationPhase":"CLOSED","registrationOpen":false}',
  'Administrative close takes precedence over registration hours');
reset role;
update unitera_private.events set status='ONGOING' where slug='campaign-state-test';
set local role anon;
select ok(api.get_public_event('campaign-state-test') @> '{"registrationPhase":"ONGOING","registrationOpen":false}',
  'Ongoing event can be advertised without opening registration');
reset role;
select * from finish();
rollback;
