create table unitera_private.missions (
  event_id uuid not null references unitera_private.events(id),
  code text not null check(code in ('MIND_MAZE','BUILD_LAB','BRAIN_BLITZ','STRATEGY_ROOM')),
  zone text not null check(char_length(btrim(zone)) between 1 and 100),
  duration_minutes integer not null check(duration_minutes between 1 and 1440),
  capacity_teams integer not null check(capacity_teams > 0),
  rules text not null check(char_length(rules)<=4000),
  rubric jsonb not null check(jsonb_typeof(rubric)='array'),
  primary key(event_id,code)
);

create table unitera_private.schedule_plans (
  event_id uuid primary key references unitera_private.events(id),
  version integer not null default 1,
  draft_revision integer,
  published_revision integer,
  published_at timestamptz,
  publication_count integer not null default 0
);

create table unitera_private.schedule_revisions (
  event_id uuid not null references unitera_private.schedule_plans(event_id),
  revision integer not null,
  transition_minutes integer not null check(transition_minutes between 0 and 120),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  primary key(event_id,revision)
);

create table unitera_private.mission_sessions (
  event_id uuid not null,
  revision integer not null,
  id uuid not null,
  mission_code text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  zone text not null,
  capacity_teams integer not null check(capacity_teams>0),
  check(ends_at>starts_at),
  primary key(event_id,revision,id),
  unique(event_id,revision,id,mission_code),
  foreign key(event_id,revision) references unitera_private.schedule_revisions(event_id,revision),
  foreign key(event_id,mission_code) references unitera_private.missions(event_id,code)
);

create table unitera_private.mission_assignments (
  event_id uuid not null,
  revision integer not null,
  session_id uuid not null,
  mission_code text not null,
  team_id uuid not null,
  judge_id uuid not null references unitera_private.profiles(user_id),
  primary key(event_id,revision,team_id,mission_code),
  foreign key(event_id,team_id) references unitera_private.teams(event_id,id),
  foreign key(event_id,revision,session_id,mission_code)
    references unitera_private.mission_sessions(event_id,revision,id,mission_code)
);
create index mission_assignments_session on unitera_private.mission_assignments(event_id,revision,session_id);
create index mission_assignments_judge on unitera_private.mission_assignments(event_id,revision,judge_id);

do $access$
declare v_relation text;
begin
  foreach v_relation in array array['missions','schedule_plans','schedule_revisions','mission_sessions','mission_assignments'] loop
    execute format('alter table unitera_private.%I enable row level security',v_relation);
    execute format('alter table unitera_private.%I force row level security',v_relation);
    execute format('create policy unitera_executor_access on unitera_private.%I for all to unitera_executor using (true) with check (true)',v_relation);
  end loop;
end
$access$;

grant select,insert,update on unitera_private.missions,unitera_private.schedule_plans to unitera_executor;
grant select,insert on unitera_private.schedule_revisions,unitera_private.mission_sessions,unitera_private.mission_assignments to unitera_executor;

-- Scoped Auth bridge, only called by the event administrator's planning RPC.
create function unitera_private.active_event_judges(p_event_id uuid) returns table(user_id uuid,email text)
language sql stable security definer set search_path='' as $$
  select er.user_id,u.email from unitera_private.event_roles er
  join auth.users u on u.id=er.user_id
  where er.event_id=p_event_id and er.role='MISSION_JUDGE' and er.active
    and unitera_private.is_active_registration_identity(er.user_id)
$$;
grant execute on function unitera_private.active_event_judges(uuid) to unitera_executor;

create function unitera_private.mission_title(p_code text) returns text language sql immutable
set search_path='' as $$
  select case p_code when 'MIND_MAZE' then 'Mind Maze' when 'BUILD_LAB' then 'Build Lab'
    when 'BRAIN_BLITZ' then 'Brain Blitz' when 'STRATEGY_ROOM' then 'Strategy Room' end
$$;

create function unitera_private.validate_schedule(p_event_id uuid,p_revision integer,p_complete boolean) returns void
language plpgsql stable set search_path='' as $$
declare v_event unitera_private.events%rowtype;
declare v_buffer integer;
begin
  select * into strict v_event from unitera_private.events where id=p_event_id;
  select transition_minutes into v_buffer from unitera_private.schedule_revisions
    where event_id=p_event_id and revision=p_revision;
  if not found then raise sqlstate 'PT409' using message='SCHEDULE_CHANGED'; end if;
  if exists (
    select 1 from unitera_private.mission_sessions s join unitera_private.missions m
      on m.event_id=s.event_id and m.code=s.mission_code
    where s.event_id=p_event_id and s.revision=p_revision
      and (s.starts_at<v_event.starts_at or s.ends_at>v_event.ends_at or s.zone<>m.zone
        or s.ends_at<>s.starts_at+make_interval(mins=>m.duration_minutes) or s.capacity_teams>m.capacity_teams)
  ) then raise sqlstate '22023' using message='SCHEDULE_OUTSIDE_EVENT'; end if;
  if exists (
    select 1 from unitera_private.mission_sessions a join unitera_private.mission_sessions b
      on b.event_id=a.event_id and b.revision=a.revision and a.id<b.id
      and lower(b.zone)=lower(a.zone) and a.starts_at<b.ends_at and b.starts_at<a.ends_at
    where a.event_id=p_event_id and a.revision=p_revision
  ) then raise sqlstate '22023' using message='SCHEDULE_ZONE_OVERLAP'; end if;
  if exists (
    select 1 from unitera_private.mission_assignments a
    join unitera_private.mission_sessions s on s.event_id=a.event_id and s.revision=a.revision and s.id=a.session_id
    where a.event_id=p_event_id and a.revision=p_revision group by s.id,s.capacity_teams having count(*)>s.capacity_teams
  ) then raise sqlstate '22023' using message='SCHEDULE_CAPACITY'; end if;
  if exists (
    select 1 from unitera_private.mission_assignments a
    left join unitera_private.active_event_judges(p_event_id) j on j.user_id=a.judge_id
    where a.event_id=p_event_id and a.revision=p_revision and j.user_id is null
  ) then raise sqlstate '22023' using message='JUDGE_NOT_AVAILABLE'; end if;
  if exists (
    with assignments as (
      select a.team_id,a.judge_id,a.mission_code,s.starts_at,s.ends_at from unitera_private.mission_assignments a
      join unitera_private.mission_sessions s on s.event_id=a.event_id and s.revision=a.revision and s.id=a.session_id
      where a.event_id=p_event_id and a.revision=p_revision
    ) select 1 from assignments a join assignments b
      on a.team_id=b.team_id and a.mission_code<b.mission_code
      and a.starts_at<b.ends_at+make_interval(mins=>v_buffer) and b.starts_at<a.ends_at+make_interval(mins=>v_buffer)
  ) then raise sqlstate '22023' using message='SCHEDULE_TEAM_OVERLAP'; end if;
  if exists (
    with assignments as (
      select a.team_id,a.judge_id,a.mission_code,s.starts_at,s.ends_at from unitera_private.mission_assignments a
      join unitera_private.mission_sessions s on s.event_id=a.event_id and s.revision=a.revision and s.id=a.session_id
      where a.event_id=p_event_id and a.revision=p_revision
    ) select 1 from assignments a join assignments b
      on a.judge_id=b.judge_id and (a.team_id,a.mission_code)<(b.team_id,b.mission_code)
      and a.starts_at<b.ends_at and b.starts_at<a.ends_at
  ) then raise sqlstate '22023' using message='SCHEDULE_JUDGE_OVERLAP'; end if;

  if p_complete and (
    not exists(select 1 from unitera_private.teams where event_id=p_event_id)
    or (select count(*) from unitera_private.mission_assignments where event_id=p_event_id and revision=p_revision)
       <> 4*(select count(*) from unitera_private.teams where event_id=p_event_id)
    or exists (
      select 1 from unitera_private.mission_sessions s where s.event_id=p_event_id and s.revision=p_revision
      and not exists(select 1 from unitera_private.mission_assignments a where a.event_id=s.event_id and a.revision=s.revision and a.session_id=s.id)
    )
  ) then raise sqlstate '22023' using message='SCHEDULE_INCOMPLETE'; end if;
end
$$;

create function unitera_private.get_schedule_planning(p_event_id uuid) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare v_event unitera_private.events%rowtype;
declare v_plan unitera_private.schedule_plans%rowtype;
declare v_team unitera_private.team_plans%rowtype;
declare v_revision integer;
begin
  if not unitera_private.can_manage(p_event_id) then raise sqlstate '42501' using message='FORBIDDEN'; end if;
  select * into v_event from unitera_private.events where id=p_event_id;
  if not found then raise sqlstate 'P0002' using message='NOT_FOUND'; end if;
  select * into v_plan from unitera_private.schedule_plans where event_id=p_event_id;
  select * into v_team from unitera_private.team_plans where event_id=p_event_id;
  v_revision:=coalesce(v_plan.draft_revision,v_plan.published_revision);
  return jsonb_build_object(
    'eventName',v_event.name,'eventStatus',v_event.status,'timeZone',v_event.timezone,'startsAt',v_event.starts_at,'endsAt',v_event.ends_at,
    'version',coalesce(v_plan.version,0),'publishedRevision',v_plan.published_revision,
    'draftRevision',v_plan.draft_revision,'teamVersion',coalesce(v_team.version,0),'teamState',coalesce(v_team.state,'NONE'),
    'transitionMinutes',coalesce((select transition_minutes from unitera_private.schedule_revisions where event_id=p_event_id and revision=v_revision),5),
    'missions',coalesce((select jsonb_agg(jsonb_build_object('code',m.code,'name',unitera_private.mission_title(m.code),
      'zone',m.zone,'durationMinutes',m.duration_minutes,'capacity',m.capacity_teams,'rules',m.rules,'rubric',m.rubric) order by m.code)
      from unitera_private.missions m where m.event_id=p_event_id),'[]'::jsonb),
    'teams',coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',name) order by team_no) from unitera_private.teams
      where event_id=p_event_id and v_team.state in ('PUBLISHED','LOCKED')),'[]'::jsonb),
    'judges',coalesce((select jsonb_agg(jsonb_build_object('id',user_id,'email',email) order by email,user_id)
      from unitera_private.active_event_judges(p_event_id)),'[]'::jsonb),
    'sessions',coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'missionCode',s.mission_code,
      'startsAt',s.starts_at,'assignments',coalesce((select jsonb_agg(jsonb_build_object('teamId',a.team_id,'judgeId',a.judge_id)
        order by a.team_id) from unitera_private.mission_assignments a
        where a.event_id=s.event_id and a.revision=s.revision and a.session_id=s.id),'[]'::jsonb))
       order by s.starts_at,s.mission_code,s.id)
      from unitera_private.mission_sessions s where s.event_id=p_event_id and s.revision=v_revision),'[]'::jsonb)
  );
end
$$;

create function unitera_private.save_missions(p_event_id uuid,p_version integer,p_missions jsonb) returns boolean
language plpgsql security definer set search_path='' as $$
declare v_event unitera_private.events%rowtype;
declare v_plan unitera_private.schedule_plans%rowtype;
declare m jsonb;
begin
  if not unitera_private.can_manage(p_event_id) then raise sqlstate '42501' using message='FORBIDDEN'; end if;
  select * into v_event from unitera_private.events where id=p_event_id for update;
  if v_event.status is null or v_event.status not in ('DRAFT','PUBLISHED') then raise sqlstate 'PT409' using message='INVALID_TRANSITION'; end if;
  select * into v_plan from unitera_private.schedule_plans where event_id=p_event_id;
  if p_version is distinct from coalesce(v_plan.version,0) then raise sqlstate 'PT409' using message='SCHEDULE_CHANGED'; end if;
  if exists(select 1 from unitera_private.mission_sessions s where s.event_id=p_event_id and s.revision=v_plan.published_revision
    and s.starts_at<=clock_timestamp()) then raise sqlstate 'PT409' using message='SCHEDULE_ALREADY_STARTED'; end if;
  if jsonb_typeof(p_missions) is distinct from 'array' or jsonb_array_length(p_missions)<>4
    or (select count(distinct item->>'code') from jsonb_array_elements(p_missions) item)<>4 then
    raise sqlstate '22023' using message='INVALID_MISSIONS';
  end if;
  for m in select value from jsonb_array_elements(p_missions) loop
    if m->>'code' not in ('MIND_MAZE','BUILD_LAB','BRAIN_BLITZ','STRATEGY_ROOM')
      or jsonb_typeof(m->'rubric') is distinct from 'array' then raise sqlstate '22023' using message='INVALID_MISSIONS'; end if;
    if jsonb_array_length(m->'rubric') not between 1 and 20
      or exists(select 1 from jsonb_array_elements(m->'rubric') c where
        coalesce(char_length(btrim(c->>'name')),0) not between 1 and 100 or
        coalesce(c->>'maxPoints','') !~ '^[0-9]{1,3}$' or
        (c->>'maxPoints')::integer not between 1 and 100)
      or (select sum((c->>'maxPoints')::integer) from jsonb_array_elements(m->'rubric') c)<>100
      or (select count(distinct lower(btrim(c->>'name'))) from jsonb_array_elements(m->'rubric') c) <> jsonb_array_length(m->'rubric')
      or (m->>'code'='BRAIN_BLITZ' and jsonb_array_length(m->'rubric')<>1) then
      raise sqlstate '22023' using message='INVALID_MISSION_RUBRIC';
    end if;
    insert into unitera_private.missions(event_id,code,zone,duration_minutes,capacity_teams,rules,rubric)
      values(p_event_id,m->>'code',btrim(m->>'zone'),(m->>'durationMinutes')::integer,(m->>'capacity')::integer,
        coalesce(btrim(m->>'rules'),''),m->'rubric')
      on conflict(event_id,code) do update set zone=excluded.zone,duration_minutes=excluded.duration_minutes,
        capacity_teams=excluded.capacity_teams,rules=excluded.rules,rubric=excluded.rubric;
  end loop;
  if v_plan.published_revision is not null then
    perform unitera_private.validate_schedule(p_event_id,v_plan.published_revision,true);
  end if;
  insert into unitera_private.schedule_plans(event_id) values(p_event_id)
    on conflict(event_id) do update set version=schedule_plans.version+1;
  insert into unitera_private.audit_log(event_id,actor_id,action)
    values(p_event_id,unitera_private.actor_id(),'MISSIONS_CONFIGURED');
  return true;
end
$$;

create function unitera_private.save_schedule(
  p_event_id uuid,p_version integer,p_team_version integer,p_transition integer,p_sessions jsonb
) returns integer language plpgsql security definer set search_path='' as $$
declare v_plan unitera_private.schedule_plans%rowtype;
declare v_team unitera_private.team_plans%rowtype;
declare v_session jsonb;
declare v_mission unitera_private.missions%rowtype;
declare v_id uuid;
declare v_start timestamptz;
declare v_new integer;
begin
  if not unitera_private.can_manage(p_event_id) then raise sqlstate '42501' using message='FORBIDDEN'; end if;
  perform 1 from unitera_private.events where id=p_event_id and status='PUBLISHED' for update;
  if not found then raise sqlstate 'PT409' using message='INVALID_TRANSITION'; end if;
  select * into v_team from unitera_private.team_plans where event_id=p_event_id;
  select * into v_plan from unitera_private.schedule_plans where event_id=p_event_id;
  if p_version is distinct from v_plan.version or p_team_version is distinct from v_team.version then
    raise sqlstate 'PT409' using message='SCHEDULE_CHANGED';
  end if;
  if v_team.state not in ('PUBLISHED','LOCKED') or v_team.pool_version<>unitera_private.pool_version(p_event_id)
    or not unitera_private.team_roster_valid(p_event_id) then raise sqlstate 'PT409' using message='TEAM_NOT_READY'; end if;
  if exists(select 1 from unitera_private.mission_sessions s where s.event_id=p_event_id and s.revision=v_plan.published_revision
    and s.starts_at<=clock_timestamp()) then raise sqlstate 'PT409' using message='SCHEDULE_ALREADY_STARTED'; end if;
  if jsonb_typeof(p_sessions) is distinct from 'array' or jsonb_array_length(p_sessions)=0
    or p_transition is null or p_transition not between 0 and 120 then raise sqlstate '22023' using message='INVALID_SCHEDULE'; end if;
  v_new:=v_plan.version+1;
  insert into unitera_private.schedule_revisions(event_id,revision,transition_minutes,created_by)
    values(p_event_id,v_new,p_transition,unitera_private.actor_id());
  for v_session in select value from jsonb_array_elements(p_sessions) loop
    select * into v_mission from unitera_private.missions where event_id=p_event_id and code=v_session->>'missionCode';
    if not found or jsonb_typeof(v_session->'assignments') is distinct from 'array' then
      raise sqlstate '22023' using message='INVALID_SCHEDULE';
    end if;
    v_id:=(v_session->>'id')::uuid;
    v_start:=(v_session->>'startsAt')::timestamptz;
    insert into unitera_private.mission_sessions(event_id,revision,id,mission_code,starts_at,ends_at,zone,capacity_teams)
      values(p_event_id,v_new,v_id,v_mission.code,v_start,v_start+make_interval(mins=>v_mission.duration_minutes),v_mission.zone,v_mission.capacity_teams);
    insert into unitera_private.mission_assignments(event_id,revision,session_id,mission_code,team_id,judge_id)
      select p_event_id,v_new,v_id,v_mission.code,(item->>'teamId')::uuid,(item->>'judgeId')::uuid
        from jsonb_array_elements(v_session->'assignments') item;
  end loop;
  perform unitera_private.validate_schedule(p_event_id,v_new,false);
  update unitera_private.schedule_plans set version=v_new,draft_revision=v_new where event_id=p_event_id;
  insert into unitera_private.audit_log(event_id,actor_id,action)
    values(p_event_id,unitera_private.actor_id(),'SCHEDULE_DRAFT_SAVED');
  return v_new;
end
$$;

create function unitera_private.publish_schedule(p_event_id uuid,p_version integer,p_team_version integer) returns boolean
language plpgsql security definer set search_path='' as $$
declare v_plan unitera_private.schedule_plans%rowtype;
declare v_team unitera_private.team_plans%rowtype;
begin
  if not unitera_private.can_manage(p_event_id) then raise sqlstate '42501' using message='FORBIDDEN'; end if;
  perform 1 from unitera_private.events where id=p_event_id and status='PUBLISHED' for update;
  if not found then raise sqlstate 'PT409' using message='INVALID_TRANSITION'; end if;
  select * into v_team from unitera_private.team_plans where event_id=p_event_id;
  select * into v_plan from unitera_private.schedule_plans where event_id=p_event_id;
  if p_version is distinct from v_plan.version or p_team_version is distinct from v_team.version or v_plan.draft_revision is null then
    raise sqlstate 'PT409' using message='SCHEDULE_CHANGED';
  end if;
  if v_team.state not in ('PUBLISHED','LOCKED') or v_team.pool_version<>unitera_private.pool_version(p_event_id)
    or not unitera_private.team_roster_valid(p_event_id) then raise sqlstate 'PT409' using message='TEAM_NOT_READY'; end if;
  if exists(select 1 from unitera_private.mission_sessions s where s.event_id=p_event_id
    and s.revision in (v_plan.draft_revision,v_plan.published_revision) and s.starts_at<=clock_timestamp()) then
    raise sqlstate 'PT409' using message='SCHEDULE_ALREADY_STARTED';
  end if;
  perform unitera_private.validate_schedule(p_event_id,v_plan.draft_revision,true);
  update unitera_private.schedule_plans set version=version+1,published_revision=draft_revision,draft_revision=null,
    published_at=clock_timestamp(),publication_count=publication_count+1 where event_id=p_event_id;
  insert into unitera_private.audit_log(event_id,actor_id,action)
    values(p_event_id,unitera_private.actor_id(),case when v_plan.publication_count=0 then 'SCHEDULE_PUBLISHED' else 'SCHEDULE_REVISED' end);
  return true;
end
$$;

create function unitera_private.lock_teams(p_event_id uuid,p_version integer) returns boolean
language plpgsql security definer set search_path='' as $$
declare v_team unitera_private.team_plans%rowtype;
declare v_plan unitera_private.schedule_plans%rowtype;
begin
  if not unitera_private.can_manage(p_event_id) then raise sqlstate '42501' using message='FORBIDDEN'; end if;
  perform 1 from unitera_private.events where id=p_event_id and roster_locked_at is null and status='PUBLISHED' for update;
  if not found then raise sqlstate 'PT409' using message='ROSTER_LOCKED'; end if;
  select * into v_team from unitera_private.team_plans where event_id=p_event_id;
  select * into v_plan from unitera_private.schedule_plans where event_id=p_event_id;
  if p_version is distinct from v_team.version or v_team.state is distinct from 'PUBLISHED' then
    raise sqlstate 'PT409' using message='TEAM_CHANGED';
  end if;
  if v_team.pool_version<>unitera_private.pool_version(p_event_id) or not unitera_private.team_roster_valid(p_event_id) then
    raise sqlstate 'PT409' using message='POOL_CHANGED';
  end if;
  if v_plan.published_revision is null then raise sqlstate 'PT409' using message='PUBLISH_SCHEDULE_FIRST'; end if;
  perform unitera_private.validate_schedule(p_event_id,v_plan.published_revision,true);
  if exists(select 1 from unitera_private.mission_sessions s where s.event_id=p_event_id
    and s.revision=v_plan.published_revision and s.starts_at<=clock_timestamp()) then
    raise sqlstate 'PT409' using message='SCHEDULE_ALREADY_STARTED';
  end if;
  update unitera_private.team_plans set state='LOCKED',locked_at=clock_timestamp(),version=version+1 where event_id=p_event_id;
  update unitera_private.events set roster_locked_at=clock_timestamp(),version=version+1 where id=p_event_id;
  perform unitera_private.record_team_change(p_event_id,'TEAM_ROSTER_LOCKED',null);
  return true;
end
$$;

create function unitera_private.revalidate_schedule_on_roster_change() returns trigger
language plpgsql security definer set search_path='' as $$
declare v_revision integer;
begin
  select published_revision into v_revision from unitera_private.schedule_plans where event_id=new.event_id;
  if v_revision is not null then perform unitera_private.validate_schedule(new.event_id,v_revision,true); end if;
  return new;
end
$$;
create constraint trigger revalidate_published_schedule after update on unitera_private.team_plans
  deferrable initially deferred for each row when(old.state='PUBLISHED' and new.state='PUBLISHED')
  execute function unitera_private.revalidate_schedule_on_roster_change();

create function unitera_private.schedule_view(p_event_id uuid,p_audience text) returns jsonb
language sql stable security definer set search_path='' as $$
  select jsonb_build_object('name',e.name,'timeZone',e.timezone,'publishedAt',p.published_at,
    'revised',p.publication_count>1,
    'slots',coalesce((select jsonb_agg(jsonb_build_object('mission',unitera_private.mission_title(s.mission_code),
      'zone',s.zone,'startsAt',s.starts_at,'endsAt',s.ends_at,'team',case when p_audience='JUDGE' then t.name end)
      order by s.starts_at,s.mission_code,t.name)
     from unitera_private.mission_sessions s
     left join unitera_private.mission_assignments a on p_audience<>'PUBLIC'
       and a.event_id=s.event_id and a.revision=s.revision and a.session_id=s.id
     left join unitera_private.teams t on t.event_id=a.event_id and t.id=a.team_id
     where s.event_id=e.id and s.revision=p.published_revision and (
       p_audience='PUBLIC'
       or (p_audience='JUDGE' and a.judge_id=unitera_private.actor_id())
       or (p_audience='PARTICIPANT' and exists(select 1 from unitera_private.team_members me
         join unitera_private.registrations r on r.event_id=me.event_id and r.id=me.registration_id
         where me.event_id=e.id and me.team_id=a.team_id
           and r.user_id=unitera_private.actor_id() and r.status='APPROVED'))
     )),'[]'::jsonb))
  from unitera_private.events e join unitera_private.schedule_plans p on p.event_id=e.id
  where e.id=p_event_id and e.status in ('PUBLISHED','ONGOING','COMPLETED') and p.published_revision is not null and (
    p_audience='PUBLIC'
    or (unitera_private.verified_email() is not null and (
      (p_audience='JUDGE' and exists(select 1 from unitera_private.event_roles
        where event_id=e.id and user_id=unitera_private.actor_id() and role='MISSION_JUDGE' and active))
      or (p_audience='PARTICIPANT' and exists(select 1 from unitera_private.team_plans t where t.event_id=e.id
        and (t.state='LOCKED' or (t.state='PUBLISHED' and t.pool_version=unitera_private.pool_version(e.id))))
        and exists(select 1 from unitera_private.registrations r where r.event_id=e.id
          and r.user_id=unitera_private.actor_id() and r.status='APPROVED'))
    ))
  )
$$;

create function api.get_schedule_planning(p_event_id uuid) returns jsonb language sql stable set search_path=''
begin atomic select unitera_private.get_schedule_planning(p_event_id); end;
create function api.save_missions(p_event_id uuid,p_version integer,p_missions jsonb) returns boolean language sql set search_path=''
begin atomic select unitera_private.save_missions(p_event_id,p_version,p_missions); end;
create function api.save_schedule(p_event_id uuid,p_version integer,p_team_version integer,p_transition integer,p_sessions jsonb)
returns integer language sql set search_path=''
begin atomic select unitera_private.save_schedule(p_event_id,p_version,p_team_version,p_transition,p_sessions); end;
create function api.publish_schedule(p_event_id uuid,p_version integer,p_team_version integer) returns boolean language sql set search_path=''
begin atomic select unitera_private.publish_schedule(p_event_id,p_version,p_team_version); end;
create function api.lock_teams(p_event_id uuid,p_version integer) returns boolean language sql set search_path=''
begin atomic select unitera_private.lock_teams(p_event_id,p_version); end;
create function api.get_public_schedule(p_event_id uuid) returns jsonb language sql stable set search_path=''
begin atomic select unitera_private.schedule_view(p_event_id,'PUBLIC'); end;
create function api.get_my_schedule(p_event_id uuid) returns jsonb language sql stable set search_path=''
begin atomic select unitera_private.schedule_view(p_event_id,'PARTICIPANT'); end;
create function api.get_judge_schedule(p_event_id uuid) returns jsonb language sql stable set search_path=''
begin atomic select unitera_private.schedule_view(p_event_id,'JUDGE'); end;

grant create on schema unitera_private to unitera_executor;
alter function unitera_private.mission_title(text) owner to unitera_executor;
alter function unitera_private.validate_schedule(uuid,integer,boolean) owner to unitera_executor;
alter function unitera_private.get_schedule_planning(uuid) owner to unitera_executor;
alter function unitera_private.save_missions(uuid,integer,jsonb) owner to unitera_executor;
alter function unitera_private.save_schedule(uuid,integer,integer,integer,jsonb) owner to unitera_executor;
alter function unitera_private.publish_schedule(uuid,integer,integer) owner to unitera_executor;
alter function unitera_private.lock_teams(uuid,integer) owner to unitera_executor;
alter function unitera_private.revalidate_schedule_on_roster_change() owner to unitera_executor;
alter function unitera_private.schedule_view(uuid,text) owner to unitera_executor;
revoke create on schema unitera_private from unitera_executor;

grant execute on function api.get_public_schedule(uuid),unitera_private.schedule_view(uuid,text) to anon,authenticated;
grant execute on function
  api.get_schedule_planning(uuid),unitera_private.get_schedule_planning(uuid),
  api.save_missions(uuid,integer,jsonb),unitera_private.save_missions(uuid,integer,jsonb),
  api.save_schedule(uuid,integer,integer,integer,jsonb),unitera_private.save_schedule(uuid,integer,integer,integer,jsonb),
  api.publish_schedule(uuid,integer,integer),unitera_private.publish_schedule(uuid,integer,integer),
  api.lock_teams(uuid,integer),unitera_private.lock_teams(uuid,integer),
  api.get_my_schedule(uuid),api.get_judge_schedule(uuid)
to authenticated;
