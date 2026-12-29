begin;
create extension if not exists pgtap with schema extensions;
set local search_path=extensions,pg_catalog;
select no_plan();

insert into auth.users(id,email,email_confirmed_at)
select ('40000000-0000-4000-8000-' || lpad(n::text,12,'0'))::uuid,'roster-' || n || '@unitera.test',now()
from generate_series(1,12) n;
insert into unitera_private.profiles(user_id) select id from auth.users where email like 'roster-%@unitera.test';
insert into unitera_private.global_roles(user_id,role) values ('40000000-0000-4000-8000-000000000001','SUPER_ADMIN');
update unitera_private.events set status='COMPLETED' where status in ('PUBLISHED','ONGOING');
insert into unitera_private.events(id,slug,name,location,timezone,capacity,starts_at,ends_at,registration_opens_at,registration_closes_at,terms,status)
values ('41000000-0000-4000-8000-000000000001','roster-test','Uji jadwal','Lokasi uji','Asia/Jakarta',20,
  now()+interval '1 day',now()+interval '2 days',now()-interval '2 hours',now()+interval '1 hour','Ketentuan uji','PUBLISHED');
insert into unitera_private.event_roles(event_id,user_id,role)
values ('41000000-0000-4000-8000-000000000001','40000000-0000-4000-8000-000000000010','MISSION_JUDGE'),
  ('41000000-0000-4000-8000-000000000001','40000000-0000-4000-8000-000000000011','MISSION_JUDGE');
insert into unitera_private.departments(id,event_id,name)
values ('42000000-0000-4000-8000-000000000001','41000000-0000-4000-8000-000000000001','Operasional');
insert into unitera_private.registrations(id,event_id,user_id,full_name,employee_id,department_id,phone,verified_email_snapshot,terms_version,status,waitlisted_at)
select ('43000000-0000-4000-8000-' || lpad(n::text,12,'0'))::uuid,'41000000-0000-4000-8000-000000000001',
  ('40000000-0000-4000-8000-' || lpad(n::text,12,'0'))::uuid,'Pendaftar ' || n,'000' || n,
  '42000000-0000-4000-8000-000000000001','081234567890','roster-' || n || '@unitera.test',1,
  case when n=12 then 'WAITLISTED' else 'APPROVED' end,case when n=12 then now() end
from unnest(array[2,3,4,5,6,7,8,9,12]) n;

select set_config('test.event','41000000-0000-4000-8000-000000000001',true) as cfg \gset
select set_config('test.teams',(select jsonb_agg(jsonb_build_object(
  'id','44000000-0000-4000-8000-00000000000' || t,
  'name','Tim ' || t,'captainId','43000000-0000-4000-8000-00000000000' || (t*4-2),
  'memberIds',(select jsonb_agg('43000000-0000-4000-8000-00000000000' || m) from generate_series(t*4-2,t*4+1) m)
  ) order by t) from generate_series(1,2) t)::text,true) as cfg \gset
select set_config('test.missions',(select jsonb_agg(jsonb_build_object(
  'code',code,'zone',code,'durationMinutes',20,'capacity',1,'rubric',jsonb_build_array(jsonb_build_object('name','Kriteria','maxPoints',100))
  )) from unnest(array['MIND_MAZE','BUILD_LAB','BRAIN_BLITZ','STRATEGY_ROOM']) code)::text,true) as cfg \gset
select set_config('test.slots',(select jsonb_agg(jsonb_build_object(
  'id','45000000-0000-4000-8000-00000000000' || ((r-1)*2+t),
  'missionCode',(array['MIND_MAZE','BUILD_LAB','BRAIN_BLITZ','STRATEGY_ROOM'])[1+((r+t-2)%4)],
  'startsAt',now()+interval '25 hours'+make_interval(mins=>(r-1)*25),
  'assignments',jsonb_build_array(jsonb_build_object(
    'teamId','44000000-0000-4000-8000-00000000000' || t,
    'judgeId','40000000-0000-4000-8000-00000000001' || (t-1)
  ))) order by r,t) from generate_series(1,4) r cross join generate_series(1,2) t)::text,true) as cfg \gset

set local role authenticated;
select set_config('request.jwt.claim.sub','40000000-0000-4000-8000-000000000002',true) as actor \gset
select throws_ok($$select api.get_team_planning(current_setting('test.event')::uuid)$$,'42501','FORBIDDEN','Participant cannot plan teams');
select throws_ok($$select api.get_schedule_planning(current_setting('test.event')::uuid)$$,'42501','FORBIDDEN','Participant cannot plan schedules');
select set_config('request.jwt.claim.sub','40000000-0000-4000-8000-000000000001',true) as actor \gset
select is(jsonb_array_length(api.get_team_planning(current_setting('test.event')::uuid)->'pool'),8,'Pool excludes waitlisted registration');
select set_config('test.pool',api.get_team_planning(current_setting('test.event')::uuid)->>'poolVersion',true) as cfg \gset
select throws_ok($$select api.save_teams(current_setting('test.event')::uuid,0,repeat('a',64),'BALANCED','test',5,current_setting('test.teams')::jsonb,'GENERATE',false)$$,
  'PT409','POOL_CHANGED','Reject stale pool');
select throws_ok($$select api.save_teams(current_setting('test.event')::uuid,0,current_setting('test.pool'),'BALANCED','test',5,jsonb_build_array(current_setting('test.teams')::jsonb->0),'GENERATE',false)$$,
  '22023','INVALID_TEAM_ROSTER','Reject unassigned eligible participants');
select is(api.save_teams(current_setting('test.event')::uuid,0,current_setting('test.pool'),'BALANCED','test',5,current_setting('test.teams')::jsonb,'GENERATE',false)->>'state','DRAFT','Save valid draft');
select throws_ok($$select api.save_teams(current_setting('test.event')::uuid,1,current_setting('test.pool'),'BALANCED','test',5,current_setting('test.teams')::jsonb,'GENERATE',false)$$,
  'PT409','CONFIRM_DRAFT_REPLACE','Draft replacement requires confirmation');
select throws_ok($$select api.publish_teams(current_setting('test.event')::uuid,1,current_setting('test.pool'))$$,
  'PT409','CLOSE_REGISTRATION_FIRST','Cannot publish teams during registration');
select set_config('request.jwt.claim.sub','40000000-0000-4000-8000-000000000002',true) as actor \gset
select is(api.get_my_team(current_setting('test.event')::uuid),null::jsonb,'Draft team is private');
reset role;
update unitera_private.events set registration_closed=true where id=current_setting('test.event')::uuid;
set local role authenticated;
select set_config('request.jwt.claim.sub','40000000-0000-4000-8000-000000000001',true) as actor \gset
select ok(api.publish_teams(current_setting('test.event')::uuid,1,current_setting('test.pool')),'Publish valid teams');
reset role;
update unitera_private.registrations set status='APPROVED' where id='43000000-0000-4000-8000-000000000012';
set local role authenticated;
select set_config('request.jwt.claim.sub','40000000-0000-4000-8000-000000000002',true) as actor \gset
select is(api.get_my_team(current_setting('test.event')::uuid)->>'needsReview','true','Pool change flags published team for review');
select is(api.get_my_team(current_setting('test.event')::uuid)->'members','[]'::jsonb,'Stale roster hides member details');
reset role;
update unitera_private.registrations set status='WAITLISTED' where id='43000000-0000-4000-8000-000000000012';
set local role authenticated;
select set_config('request.jwt.claim.sub','40000000-0000-4000-8000-000000000001',true) as actor \gset
select throws_ok($$select api.lock_teams(current_setting('test.event')::uuid,2)$$,'PT409','PUBLISH_SCHEDULE_FIRST','Roster remains unlocked before schedule publication');
select throws_ok($$select api.save_missions(current_setting('test.event')::uuid,0,jsonb_set(current_setting('test.missions')::jsonb,'{0,rubric,0,maxPoints}','99'))$$,
  '22023','INVALID_MISSION_RUBRIC','Reject rubrics that do not total 100');
select ok(api.save_missions(current_setting('test.event')::uuid,0,current_setting('test.missions')::jsonb),'Save four mission configurations');
select is(jsonb_array_length(api.get_schedule_planning(current_setting('test.event')::uuid)->'judges'),2,'Admin planning lists active verified judges');
select throws_ok($$select api.save_schedule(current_setting('test.event')::uuid,1,2,5,
  jsonb_set(current_setting('test.slots')::jsonb,'{0,startsAt}',to_jsonb(now())))$$,'22023','SCHEDULE_OUTSIDE_EVENT','Reject session outside event');
select throws_ok($$select api.save_schedule(current_setting('test.event')::uuid,1,2,5,
  jsonb_set(current_setting('test.slots')::jsonb,'{0,assignments,0,judgeId}',to_jsonb('40000000-0000-4000-8000-000000000002'::text)))$$,
  '22023','JUDGE_NOT_AVAILABLE','Reject assignment to non-judge');
select throws_ok($$select api.save_schedule(current_setting('test.event')::uuid,1,2,5,
  jsonb_set(current_setting('test.slots')::jsonb,'{1,assignments,0,judgeId}',current_setting('test.slots')::jsonb#>'{0,assignments,0,judgeId}'))$$,
  '22023','SCHEDULE_JUDGE_OVERLAP','Reject simultaneous assignments to the same judge');
select throws_ok($$select api.save_schedule(current_setting('test.event')::uuid,1,2,6,current_setting('test.slots')::jsonb)$$,
  '22023','SCHEDULE_TEAM_OVERLAP','Reject insufficient transition even without session overlap');
select throws_ok($$select api.save_schedule(current_setting('test.event')::uuid,1,2,5,
  jsonb_build_array(jsonb_set(current_setting('test.slots')::jsonb->0,'{assignments}',
    jsonb_build_array(current_setting('test.slots')::jsonb#>'{0,assignments,0}',current_setting('test.slots')::jsonb#>'{1,assignments,0}'))))$$,
  '22023','SCHEDULE_CAPACITY','Reject assignment over venue capacity');
select throws_ok($$select api.save_schedule(current_setting('test.event')::uuid,1,2,5,
  jsonb_build_array(current_setting('test.slots')::jsonb->0,jsonb_set(current_setting('test.slots')::jsonb->1,'{missionCode}',current_setting('test.slots')::jsonb#>'{0,missionCode}')))$$,
  '22023','SCHEDULE_ZONE_OVERLAP','Reject simultaneous sessions using the same arena');
select is(api.save_schedule(current_setting('test.event')::uuid,1,2,5,jsonb_build_array(current_setting('test.slots')::jsonb->0)),2,'Partial schedule can be saved as draft');
select throws_ok($$select api.publish_schedule(current_setting('test.event')::uuid,2,2)$$,
  '22023','SCHEDULE_INCOMPLETE','Partial schedule cannot be published');
select is(api.get_public_schedule(current_setting('test.event')::uuid),null::jsonb,'Draft schedule is not public');
select is(api.save_schedule(current_setting('test.event')::uuid,2,2,5,current_setting('test.slots')::jsonb),3,'Save valid full rotation');
select ok(api.publish_schedule(current_setting('test.event')::uuid,3,2),'Publish validated schedule');
reset role;
select throws_ok($$update unitera_private.events set starts_at=starts_at+interval '2 hours' where id=current_setting('test.event')::uuid$$,
  '22023','SCHEDULE_OUTSIDE_EVENT','Cannot move event window past a published session');
set local role authenticated;
select is(api.save_schedule(current_setting('test.event')::uuid,4,2,5,jsonb_build_array(current_setting('test.slots')::jsonb->0)),5,'Create a separate revision draft');
select is(jsonb_array_length(api.get_public_schedule(current_setting('test.event')::uuid)->'slots'),8,'Incomplete revision leaves current publication intact');
select is(api.save_schedule(current_setting('test.event')::uuid,5,2,5,current_setting('test.slots')::jsonb),6,'Save a complete revised schedule');
select ok(api.publish_schedule(current_setting('test.event')::uuid,6,2),'Publish revised schedule');
select is(api.get_public_schedule(current_setting('test.event')::uuid)->>'revised','true','Mark a revised schedule');
select ok(api.lock_teams(current_setting('test.event')::uuid,2),'Lock validated roster');
select throws_ok($$select api.save_teams(current_setting('test.event')::uuid,3,current_setting('test.pool'),'BALANCED','test',5,current_setting('test.teams')::jsonb,'EDIT',false,'Alasan uji')$$,
  'PT409','ROSTER_LOCKED','Locked roster cannot be edited');
select throws_ok($$select api.process_registration_review(current_setting('test.event')::uuid,'43000000-0000-4000-8000-000000000002',
  '46000000-0000-4000-8000-000000000001',1,'CANCEL',false,'Alasan uji')$$,'PT409','REVIEW_CLOSED','Locked roster closes registration review');

select set_config('request.jwt.claim.sub','40000000-0000-4000-8000-000000000002',true) as actor \gset
select is(api.get_my_team(current_setting('test.event')::uuid)->>'name','Tim 1','Participant sees only own team');
select is(jsonb_array_length(api.get_my_team(current_setting('test.event')::uuid)->'members'),4,'Own team contains four members');
select is(jsonb_array_length(api.get_my_schedule(current_setting('test.event')::uuid)->'slots'),4,'Participant sees only own team schedule');
select is(api.get_judge_schedule(current_setting('test.event')::uuid),null::jsonb,'Participant has no judge schedule');
select set_config('request.jwt.claim.sub','40000000-0000-4000-8000-000000000010',true) as actor \gset
select is(jsonb_array_length(api.get_judge_schedule(current_setting('test.event')::uuid)->'slots'),4,'Judge sees only own assignments');
select is(api.get_judge_schedule(current_setting('test.event')::uuid)#>>'{slots,0,team}','Tim 1','Assigned judge sees the assigned team name');
select is(api.get_my_schedule(current_setting('test.event')::uuid),null::jsonb,'Judges do not inherit participant schedule');
select set_config('request.jwt.claim.sub','40000000-0000-4000-8000-000000000012',true) as actor \gset
select is(api.get_my_team(current_setting('test.event')::uuid),null::jsonb,'Waitlisted participant has no team');
select is(api.get_my_schedule(current_setting('test.event')::uuid),null::jsonb,'Waitlisted participant has no private schedule');
set local role anon;
select is(api.get_public_schedule(current_setting('test.event')::uuid)#>>'{slots,0,team}',null::text,'Anonymous schedule omits team and judge identities');
reset role;
select * from finish();
rollback;
