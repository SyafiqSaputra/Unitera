begin;
create extension if not exists pgtap with schema extensions;
set local search_path=extensions,pg_catalog;
select no_plan();

insert into auth.users(id,email,email_confirmed_at)
  select ('30000000-0000-4000-8000-' || lpad(n::text,12,'0'))::uuid,
    'review-fixture-' || n || '@unitera.test',case when n=6 then null else now() end
  from generate_series(1,7) n;
insert into unitera_private.profiles(user_id)
  select id from auth.users where email like 'review-fixture-%@unitera.test';
insert into unitera_private.global_roles(user_id,role)
  values ('30000000-0000-4000-8000-000000000001','SUPER_ADMIN');

update unitera_private.events set status='COMPLETED' where status in ('PUBLISHED','ONGOING');
insert into unitera_private.events(id,slug,name,location,timezone,capacity,starts_at,ends_at,
  registration_opens_at,registration_closes_at,terms,status)
values ('31000000-0000-4000-8000-000000000001','unitera-review-test','Uji review','Lokasi uji',
  'Asia/Jakarta',1,now()+interval '2 hours',now()+interval '3 hours',now()-interval '2 hours',
  now()+interval '1 hour','Ketentuan sintetis','PUBLISHED');
insert into unitera_private.departments(id,event_id,name)
  values ('32000000-0000-4000-8000-000000000001','31000000-0000-4000-8000-000000000001','Operasional');

insert into unitera_private.registrations(id,event_id,user_id,full_name,employee_id,department_id,phone,verified_email_snapshot,terms_version)
  select ('33000000-0000-4000-8000-' || lpad(n::text,12,'0'))::uuid,
    '31000000-0000-4000-8000-000000000001',
    ('30000000-0000-4000-8000-' || lpad(n::text,12,'0'))::uuid,
    'Pendaftar uji ' || n,'000' || n,'32000000-0000-4000-8000-000000000001',
    '081234567890','review-fixture-' || n || '@unitera.test',1
  from generate_series(2,7) n;

create function unitera_private.test_fail_ticket() returns trigger
language plpgsql set search_path = '' as $$ begin raise exception 'Ticket fixture failure'; end $$;
create trigger test_fail_ticket before insert on unitera_private.ticket_secrets
for each row execute function unitera_private.test_fail_ticket();

set local role authenticated;
select set_config('request.jwt.claim.sub','30000000-0000-4000-8000-000000000002',true) as actor \gset
select throws_ok($$select api.list_event_registrations('31000000-0000-4000-8000-000000000001')$$,
  '42501','FORBIDDEN','Participant may not list event registrations');
select is(api.get_my_ticket('31000000-0000-4000-8000-000000000001'),null::jsonb,'Pending registration has no ticket');

select set_config('request.jwt.claim.sub','30000000-0000-4000-8000-000000000001',true) as actor \gset
select throws_ok($$select api.process_registration_review('31000000-0000-4000-8000-000000000001',
  '33000000-0000-4000-8000-000000000002','34000000-0000-4000-8000-000000000001',1,'APPROVE')$$,
  '22023','ELIGIBILITY_REQUIRED','Approval requires manual eligibility confirmation');
select throws_ok($$select api.process_registration_review('31000000-0000-4000-8000-000000000001',
  '33000000-0000-4000-8000-000000000006','34000000-0000-4000-8000-000000000006',1,'APPROVE',true)$$,
  '22023','ELIGIBILITY_REQUIRED','Admin cannot approve an unverified account');
select throws_ok($$select api.process_registration_review('31000000-0000-4000-8000-000000000001',
  '33000000-0000-4000-8000-000000000002','34000000-0000-4000-8000-000000000001',1,'APPROVE',true)$$,
  'P0001','Ticket fixture failure','Ticket issuance failure aborts approval transaction');
select is(api.get_event_registration('31000000-0000-4000-8000-000000000001','33000000-0000-4000-8000-000000000002')->>'status',
  'PENDING','Failed issuance leaves registration pending');
reset role;
select is((select count(*) from unitera_private.tickets where event_id='31000000-0000-4000-8000-000000000001'),
  0::bigint,'Failed issuance did not leave an orphan ticket');
drop trigger test_fail_ticket on unitera_private.ticket_secrets;

set local role authenticated;
select is(api.process_registration_review('31000000-0000-4000-8000-000000000001','33000000-0000-4000-8000-000000000002',
  '34000000-0000-4000-8000-000000000001',1,'APPROVE',true)->>'status','APPROVED','Last slot issues one ticket');
select is(api.process_registration_review('31000000-0000-4000-8000-000000000001','33000000-0000-4000-8000-000000000002',
  '34000000-0000-4000-8000-000000000001',1,'APPROVE',true)->>'version','2','Retry replays original receipt');
reset role;
update unitera_private.registrations set status='WAITLISTED',waitlisted_at=now()-interval '1 hour'
  where id='33000000-0000-4000-8000-000000000006';
set local role authenticated;
select throws_ok($$select api.process_registration_review('31000000-0000-4000-8000-000000000001',
  '33000000-0000-4000-8000-000000000002','34000000-0000-4000-8000-000000000001',2,'CANCEL',false,'Changed payload')$$,
  'PT409','REVIEW_KEY_REUSED','Changed request cannot reuse mutation key');
select is(api.process_registration_review('31000000-0000-4000-8000-000000000001','33000000-0000-4000-8000-000000000003',
  '34000000-0000-4000-8000-000000000003',1,'APPROVE',true)->>'status','WAITLISTED','Confirmed eligible applicant joins waitlist when full');
select throws_ok($$select api.process_registration_review('31000000-0000-4000-8000-000000000001',
  '33000000-0000-4000-8000-000000000003','34000000-0000-4000-8000-000000000007',2,'PROMOTE')$$,
  'PT409','NO_AVAILABLE_SLOT','Promotion cannot exceed event capacity');
select is(api.list_event_registrations('31000000-0000-4000-8000-000000000001','Pendaftar uji 3','WAITLISTED')->>'total',
  '1','Search and status filter return the correct count');
select ok(not (api.get_event_registration('31000000-0000-4000-8000-000000000001','33000000-0000-4000-8000-000000000002') ? 'token'),
  'Admin review data does not expose ticket tokens');
select is(api.get_my_ticket('31000000-0000-4000-8000-000000000001'),null::jsonb,'Admin does not inherit a participant ticket');

select set_config('request.jwt.claim.sub','30000000-0000-4000-8000-000000000002',true) as actor \gset
select ok((api.get_my_ticket('31000000-0000-4000-8000-000000000001')->>'token') ~ '^[0-9a-f-]{36}$',
  'Only the approved owner receives an opaque token');
select set_config('request.jwt.claim.sub','30000000-0000-4000-8000-000000000003',true) as actor \gset
select is(api.get_my_ticket('31000000-0000-4000-8000-000000000001'),null::jsonb,'Waitlisted users do not receive a ticket');

select set_config('request.jwt.claim.sub','30000000-0000-4000-8000-000000000001',true) as actor \gset
select is(api.process_registration_review('31000000-0000-4000-8000-000000000001','33000000-0000-4000-8000-000000000002',
  '34000000-0000-4000-8000-000000000008',2,'CANCEL',false,'Pembatalan uji')->>'status','CANCELLED','Cancellation frees the slot and revokes the ticket');
select is(api.process_registration_review('31000000-0000-4000-8000-000000000001','33000000-0000-4000-8000-000000000004',
  '34000000-0000-4000-8000-000000000004',1,'APPROVE',true)->>'status','WAITLISTED','New approval cannot leapfrog the oldest eligible candidate');
select throws_ok($$select api.process_registration_review('31000000-0000-4000-8000-000000000001',
  '33000000-0000-4000-8000-000000000004','34000000-0000-4000-8000-000000000009',2,'PROMOTE')$$,
  'PT409','QUEUE_PRIORITY','Cannot promote a newer eligible candidate ahead of FIFO');
select is(api.process_registration_review('31000000-0000-4000-8000-000000000001','33000000-0000-4000-8000-000000000003',
  '34000000-0000-4000-8000-000000000007',2,'PROMOTE')->>'status','APPROVED','Admin can promote the oldest eligible candidate');
select is(api.process_registration_review('31000000-0000-4000-8000-000000000001','33000000-0000-4000-8000-000000000005',
  '34000000-0000-4000-8000-000000000005',1,'REJECT',false,'Kelayakan belum terkonfirmasi.')->>'status','REJECTED','Reject requires and stores a reason');

select set_config('request.jwt.claim.sub','30000000-0000-4000-8000-000000000002',true) as actor \gset
select is(api.get_my_ticket('31000000-0000-4000-8000-000000000001'),null::jsonb,'Revoked ticket no longer resolves for the owner');
select set_config('request.jwt.claim.sub','30000000-0000-4000-8000-000000000005',true) as actor \gset
select is(api.get_my_registration('31000000-0000-4000-8000-000000000001')->>'reason',
  'Kelayakan belum terkonfirmasi.','Rejected owner receives the decision reason');
reset role;

select is((select count(*) from unitera_private.tickets where event_id='31000000-0000-4000-8000-000000000001' and status='ACTIVE'),
  1::bigint,'Only one active ticket after the promotion');
select is((select count(*) from unitera_private.audit_log where event_id='31000000-0000-4000-8000-000000000001'
  and action='WAITLIST_SKIPPED_INACTIVE_IDENTITY' and object_id='33000000-0000-4000-8000-000000000006'),
  1::bigint,'FIFO promotion audits why an older unverified account was skipped');
select ok(not has_table_privilege('authenticated','unitera_private.ticket_secrets','SELECT'),'Ticket-secret tables have no client read privilege');
select ok(not has_function_privilege('anon','api.get_my_ticket(uuid)','EXECUTE'),'Anonymous cannot invoke the ticket function');
update unitera_private.events set roster_locked_at=now() where id='31000000-0000-4000-8000-000000000001';

set local role authenticated;
select set_config('request.jwt.claim.sub','30000000-0000-4000-8000-000000000001',true) as actor \gset
select throws_ok($$select api.process_registration_review('31000000-0000-4000-8000-000000000001',
  '33000000-0000-4000-8000-000000000007','34000000-0000-4000-8000-000000000010',1,'APPROVE',true)$$,
  'PT409','REVIEW_CLOSED','Roster lock stops further review');
reset role;
update unitera_private.events set roster_locked_at=null,registration_closes_at=now()-interval '30 minutes',
  review_cutoff_at=now()-interval '15 minutes' where id='31000000-0000-4000-8000-000000000001';
set local role authenticated;
select throws_ok($$select api.process_registration_review('31000000-0000-4000-8000-000000000001',
  '33000000-0000-4000-8000-000000000007','34000000-0000-4000-8000-000000000010',1,'APPROVE',true)$$,
  'PT409','REVIEW_CLOSED','Past cutoff stops further review');
reset role;

select * from finish();
rollback;
