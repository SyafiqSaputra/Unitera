begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, pg_catalog;
select no_plan();

insert into auth.users (id,email,email_confirmed_at) values
  ('10000000-0000-4000-8000-000000000001','admin-fixture@unitera.test',now()),
  ('10000000-0000-4000-8000-000000000002','participant-fixture@unitera.test',now()),
  ('10000000-0000-4000-8000-000000000003','other-fixture@unitera.test',now()),
  ('10000000-0000-4000-8000-000000000004','pending-email-fixture@unitera.test',null),
  ('10000000-0000-4000-8000-000000000005','judge-fixture@unitera.test',now());

insert into unitera_private.profiles(user_id) values('10000000-0000-4000-8000-000000000001');
insert into unitera_private.global_roles(user_id,role) values('10000000-0000-4000-8000-000000000001','SUPER_ADMIN');
update unitera_private.events set status='COMPLETED' where status in ('PUBLISHED','ONGOING');

do $test_fixture$
begin
  perform set_config('unitera.test_settings', jsonb_build_object(
    'slug','unitera-phase-two-test','name','UNITERA Test','description','Data sintetis',
    'location','Lokasi uji','timezone','Asia/Jakarta','capacity',200,
    'startsAt',now()+interval '2 days','endsAt',now()+interval '3 days',
    'registrationOpensAt',now()-interval '1 day','registrationClosesAt',now()+interval '1 day',
    'terms','Ketentuan pengujian sintetis.','departments',jsonb_build_array('Operasional','Kreatif')
  )::text,true);
  perform set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
end
$test_fixture$;

set local role authenticated;
select lives_ok($$select api.create_event(current_setting('unitera.test_settings')::jsonb)$$, 'Verified Super Admin can create a draft');
reset role;

do $test_refs$
declare
  v_event uuid;
  v_department uuid;
begin
  select id into strict v_event from unitera_private.events where slug='unitera-phase-two-test';
  select id into strict v_department from unitera_private.departments where event_id=v_event and name='Operasional';
  perform set_config('unitera.test_event',v_event::text,true);
  perform set_config('unitera.test_registration',jsonb_build_object(
    'name','Peserta Uji','employeeId',' 00042a ','departmentId',v_department,
    'phone','0812 3456 7890','termsVersion',1,'consent',true
  )::text,true);
end
$test_refs$;

set local role anon;
select is(api.get_public_event('unitera-phase-two-test'),null::jsonb,'A draft stays private at the Data API boundary');
select ok(not has_function_privilege('anon','api.submit_registration(uuid,uuid,jsonb)','EXECUTE'),'Anonymous has no submit grant');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000003',true) as actor \gset
select throws_ok($$select api.create_event(current_setting('unitera.test_settings')::jsonb)$$,
  '42501','FORBIDDEN','Ordinary participant cannot create a draft');
select throws_ok($$select api.transition_event(current_setting('unitera.test_event')::uuid,1,'PUBLISH')$$,
  '42501','FORBIDDEN','Ordinary participant cannot publish');
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true) as actor \gset
select is(api.transition_event(current_setting('unitera.test_event')::uuid,1,'PUBLISH')->>'status',
  'PUBLISHED','Super Admin can publish');
reset role;

set local role anon;
select is(api.get_public_event('unitera-phase-two-test')->>'availableSlots','200','Public quota starts at configured capacity');
select ok(not (api.get_public_event('unitera-phase-two-test') ? 'email'),'Public DTO contains no participant email');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000004',true) as actor \gset
select throws_ok($$select api.submit_registration(current_setting('unitera.test_event')::uuid,
    '20000000-0000-4000-8000-000000000001',current_setting('unitera.test_registration')::jsonb)$$,
  '42501','VERIFICATION_REQUIRED','Trusted Auth metadata is required to submit');

select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000002',true) as actor \gset
select throws_ok($$select api.submit_registration(current_setting('unitera.test_event')::uuid,
    '20000000-0000-4000-8000-000000000001',current_setting('unitera.test_registration')::jsonb || '{"termsVersion":2}'::jsonb)$$,
  'PT409','TERMS_CHANGED','Out-of-date consent rejected');
select throws_ok($$select api.submit_registration(current_setting('unitera.test_event')::uuid,
    '20000000-0000-4000-8000-000000000001',current_setting('unitera.test_registration')::jsonb || '{"consent":false}'::jsonb)$$,
  '22023','CONSENT_REQUIRED','Consent required by the database');
select is(api.submit_registration(current_setting('unitera.test_event')::uuid,
    '20000000-0000-4000-8000-000000000001',current_setting('unitera.test_registration')::jsonb)->>'status',
  'PENDING','Verified participant submits pending registration');
select is(api.get_my_registration(current_setting('unitera.test_event')::uuid)->>'employeeId','00042a','Employee ID preserves leading zeros');
select is(api.submit_registration(current_setting('unitera.test_event')::uuid,
    '20000000-0000-4000-8000-000000000001',current_setting('unitera.test_registration')::jsonb)->>'registrationNo',
  api.get_my_registration(current_setting('unitera.test_event')::uuid)->>'registrationNo','Retry returns original registration number');
select throws_ok($$select api.submit_registration(current_setting('unitera.test_event')::uuid,
    '20000000-0000-4000-8000-000000000002',current_setting('unitera.test_registration')::jsonb)$$,
  'PT409','REGISTRATION_EXISTS','New request cannot create a second registration for same account');
select is(api.get_public_event('unitera-phase-two-test')->>'availableSlots','200','Pending registration does not take a slot');

select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000003',true) as actor \gset
select is(api.get_my_registration(current_setting('unitera.test_event')::uuid),null::jsonb,'Another account cannot read the registration');
select throws_ok($$select api.submit_registration(current_setting('unitera.test_event')::uuid,
    '20000000-0000-4000-8000-000000000003',current_setting('unitera.test_registration')::jsonb || '{"employeeId":"00042A"}'::jsonb)$$,
  '23505',null,'Duplicate normalized employee ID rejected');

select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true) as actor \gset
select ok((api.begin_staff_invite(current_setting('unitera.test_event')::uuid,'judge-fixture@unitera.test',
  'MISSION_JUDGE','20000000-0000-4000-8000-000000000004')->>'send')::boolean,'Admin can reserve a judge invitation');
select throws_ok($$select api.begin_staff_invite(current_setting('unitera.test_event')::uuid,
  'judge-fixture@unitera.test','SUPER_ADMIN','20000000-0000-4000-8000-000000000005')$$,
  '22023','INVALID_INVITATION','Staff invitation cannot elevate global privilege');
select set_config('unitera.test_invite',api.list_staff(current_setting('unitera.test_event')::uuid)->0->>'id',true) as invite \gset
select ok(api.finish_staff_invite(current_setting('unitera.test_event')::uuid,current_setting('unitera.test_invite')::uuid,
  '20000000-0000-4000-8000-000000000004',true),'Only the reserved invitation is reconciled');

select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000003',true) as actor \gset
select is(api.accept_staff_invites(),0,'A different email cannot accept an invitation');
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000005',true) as actor \gset
select is(api.accept_staff_invites(),1,'Matching verified email activates the scoped invitation');
select is(api.get_my_account()->'roles'->0->>'role','MISSION_JUDGE','Activated access appears in trusted account context');
select throws_ok($$select api.transition_event(current_setting('unitera.test_event')::uuid,2,'CLOSE_REGISTRATION')$$,
  '42501','FORBIDDEN','Judge cannot manage event lifecycle');

select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true) as actor \gset
select ok(api.revoke_staff_invite(current_setting('unitera.test_event')::uuid,current_setting('unitera.test_invite')::uuid),'Admin can revoke staff access');
select is(api.transition_event(current_setting('unitera.test_event')::uuid,2,'CLOSE_REGISTRATION')->>'version',
  '3','Registration close is version checked and succeeds');
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000005',true) as actor \gset
select is(api.get_my_account()->'roles','[]'::jsonb,'Revocation takes effect without session refresh');
select throws_ok($$select api.submit_registration(current_setting('unitera.test_event')::uuid,
    '20000000-0000-4000-8000-000000000006',current_setting('unitera.test_registration')::jsonb)$$,
  'PT409','REGISTRATION_CLOSED','After closure valid input cannot submit');
reset role;

update unitera_private.profiles set active=false where user_id='10000000-0000-4000-8000-000000000002';
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000002',true) as actor \gset
select is(api.get_my_account(),null::jsonb,'Disabled profile cannot use its previous session');
select is(api.get_my_registration(current_setting('unitera.test_event')::uuid),null::jsonb,'Disabled profile cannot read its previous registration');
reset role;

select * from finish();
rollback;
