create table unitera_private.team_plans (
  event_id uuid primary key references unitera_private.events(id),
  state text not null default 'DRAFT' check (state in ('DRAFT','PUBLISHED','LOCKED')),
  max_size integer not null check (max_size between 4 and 5),
  method text not null check (method in ('BALANCED','RANDOM')),
  seed text not null check (char_length(seed) between 1 and 100),
  pool_version text not null,
  version integer not null default 1,
  published_at timestamptz,
  locked_at timestamptz
);

create table unitera_private.teams (
  id uuid primary key,
  event_id uuid not null references unitera_private.team_plans(event_id),
  team_no integer not null check (team_no > 0),
  name text not null check (char_length(btrim(name)) between 1 and 100),
  color text check (color ~ '^#[0-9A-Fa-f]{6}$'),
  unique(event_id,id),
  unique(event_id,team_no)
);

create table unitera_private.team_members (
  event_id uuid not null,
  team_id uuid not null,
  registration_id uuid not null,
  captain boolean not null,
  primary key(event_id,registration_id),
  foreign key(event_id,team_id) references unitera_private.teams(event_id,id),
  foreign key(event_id,registration_id) references unitera_private.registrations(event_id,id)
);

create unique index team_one_captain on unitera_private.team_members(event_id,team_id) where captain;
create index team_members_team on unitera_private.team_members(event_id,team_id);

create table unitera_private.team_plan_audit (
  event_id uuid not null references unitera_private.events(id),
  version integer not null,
  actor_id uuid not null references auth.users(id),
  action text not null,
  pool_version text not null,
  seed text not null,
  method text not null,
  team_count integer not null,
  member_count integer not null,
  reason text check (char_length(reason)<=500),
  recorded_at timestamptz not null default now(),
  primary key(event_id,version)
);

do $access$
declare v_relation text;
begin
  foreach v_relation in array array['team_plans','teams','team_members','team_plan_audit'] loop
    execute format('alter table unitera_private.%I enable row level security',v_relation);
    execute format('alter table unitera_private.%I force row level security',v_relation);
    execute format('create policy unitera_executor_access on unitera_private.%I for all to unitera_executor using (true) with check (true)',v_relation);
  end loop;
end
$access$;

grant select,insert,update on unitera_private.team_plans,unitera_private.teams to unitera_executor;
grant select,insert on unitera_private.team_members to unitera_executor;
grant delete on unitera_private.teams,unitera_private.team_members to unitera_executor;
grant insert on unitera_private.team_plan_audit to unitera_executor;

create function unitera_private.eligible_team_pool(p_event_id uuid)
returns table(registration_id uuid,department_id uuid,name text,department text)
language sql stable set search_path = '' as $$
  select r.id,r.department_id,r.full_name,d.name
  from unitera_private.registrations r
  join unitera_private.departments d on d.event_id=r.event_id and d.id=r.department_id
  where r.event_id=p_event_id and r.status='APPROVED'
    and unitera_private.is_active_registration_identity(r.user_id)
$$;

create function unitera_private.pool_version(p_event_id uuid) returns text
language sql stable set search_path = '' as $$
  select encode(sha256(convert_to(coalesce(string_agg(
    registration_id::text || ':' || department_id::text, ',' order by registration_id
  ),''),'UTF8')),'hex') from unitera_private.eligible_team_pool(p_event_id)
$$;

create function unitera_private.team_roster_valid(p_event_id uuid) returns boolean
language sql stable set search_path = '' as $$
  select exists(select 1 from unitera_private.teams t where t.event_id=p_event_id)
    and not exists(
      select 1 from unitera_private.teams t join unitera_private.team_plans p on p.event_id=t.event_id
      left join unitera_private.team_members m on m.event_id=t.event_id and m.team_id=t.id
      where t.event_id=p_event_id group by t.id,p.max_size
      having count(m.registration_id) not between 4 and p.max_size or count(*) filter(where m.captain)<>1
    )
    and not exists(
      (select registration_id from unitera_private.team_members where event_id=p_event_id
        except select registration_id from unitera_private.eligible_team_pool(p_event_id))
      union all
      (select registration_id from unitera_private.eligible_team_pool(p_event_id)
        except select registration_id from unitera_private.team_members where event_id=p_event_id)
    )
$$;

create function unitera_private.get_team_planning(p_event_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_event unitera_private.events%rowtype;
declare v_plan unitera_private.team_plans%rowtype;
declare v_pool_version text;
begin
  if not unitera_private.can_manage(p_event_id) then raise sqlstate '42501' using message='FORBIDDEN'; end if;
  select * into v_event from unitera_private.events where id=p_event_id;
  if not found then raise sqlstate 'P0002' using message='NOT_FOUND'; end if;
  select * into v_plan from unitera_private.team_plans where event_id=p_event_id;
  v_pool_version:=unitera_private.pool_version(p_event_id);
  return jsonb_build_object(
    'eventName',v_event.name,'registrationClosed',v_event.registration_closed or now()>=v_event.registration_closes_at,
    'poolVersion',v_pool_version,'stale',v_plan.pool_version is not null and v_plan.pool_version<>v_pool_version,
    'state',coalesce(v_plan.state,'NONE'),'version',coalesce(v_plan.version,0),
    'maxSize',coalesce(v_plan.max_size,5),'seed',v_plan.seed,'method',v_plan.method,
    'pool',coalesce((select jsonb_agg(jsonb_build_object(
       'id',r.registration_id,'name',r.name,'departmentId',r.department_id,'department',r.department
     ) order by r.registration_id) from unitera_private.eligible_team_pool(p_event_id) r),'[]'::jsonb),
    'teams',coalesce((select jsonb_agg(jsonb_build_object(
      'id',t.id,'name',t.name,'color',t.color,'number',t.team_no,
      'members',coalesce((select jsonb_agg(jsonb_build_object(
         'id',m.registration_id,'name',r.full_name,'departmentId',d.id,'department',d.name,'captain',m.captain
       ) order by m.captain desc,m.registration_id)
       from unitera_private.team_members m
       join unitera_private.registrations r on r.event_id=m.event_id and r.id=m.registration_id
       join unitera_private.departments d on d.event_id=r.event_id and d.id=r.department_id
       where m.event_id=t.event_id and m.team_id=t.id),'[]'::jsonb)
    ) order by t.team_no) from unitera_private.teams t where t.event_id=p_event_id),'[]'::jsonb)
  );
end
$$;

create function unitera_private.record_team_change(p_event_id uuid,p_action text,p_reason text) returns void
language sql set search_path = '' as $$
  insert into unitera_private.team_plan_audit(event_id,version,actor_id,action,pool_version,seed,method,team_count,member_count,reason)
  select p.event_id,p.version,unitera_private.actor_id(),p_action,p.pool_version,p.seed,p.method,
    (select count(*) from unitera_private.teams t where t.event_id=p.event_id),
    (select count(*) from unitera_private.team_members m where m.event_id=p.event_id),p_reason
  from unitera_private.team_plans p where p.event_id=p_event_id;
  insert into unitera_private.audit_log(event_id,actor_id,action)
    values(p_event_id,unitera_private.actor_id(),p_action);
$$;

create function unitera_private.save_teams(
  p_event_id uuid,p_version integer,p_pool_version text,p_method text,p_seed text,p_max_size integer,
  p_teams jsonb,p_mode text,p_confirm_replace boolean,p_reason text
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_event unitera_private.events%rowtype;
  v_plan unitera_private.team_plans%rowtype;
  v_team record;
  v_name text;
  v_pool text;
  v_no integer := 0;
  v_reason text := nullif(btrim(p_reason),'');
begin
  if not unitera_private.can_manage(p_event_id) then raise sqlstate '42501' using message='FORBIDDEN'; end if;
  if p_mode is null or p_mode not in ('GENERATE','EDIT') or p_max_size is null or p_max_size not between 4 and 5
    or p_method is null or p_method not in ('BALANCED','RANDOM') or coalesce(char_length(p_seed),0) not between 1 and 100
    or jsonb_typeof(p_teams) is distinct from 'array' or jsonb_array_length(p_teams)=0
    or char_length(v_reason)>500 then raise sqlstate '22023' using message='INVALID_TEAM_PLAN'; end if;
  select * into v_event from unitera_private.events where id=p_event_id for update;
  if not found then raise sqlstate 'P0002' using message='NOT_FOUND'; end if;
  if v_event.roster_locked_at is not null or v_event.status not in ('DRAFT','PUBLISHED') then
    raise sqlstate 'PT409' using message='ROSTER_LOCKED';
  end if;
  select * into v_plan from unitera_private.team_plans where event_id=p_event_id;
  if p_version is distinct from coalesce(v_plan.version,0) then raise sqlstate 'PT409' using message='TEAM_CHANGED'; end if;
  v_pool:=unitera_private.pool_version(p_event_id);
  if p_pool_version is distinct from v_pool then raise sqlstate 'PT409' using message='POOL_CHANGED'; end if;
  if (p_mode='EDIT' and v_plan.event_id is null) or v_plan.state='LOCKED' then
    raise sqlstate 'PT409' using message='INVALID_TRANSITION';
  end if;
  if p_mode='GENERATE' and v_plan.event_id is not null and
    (v_plan.state<>'DRAFT' or not coalesce(p_confirm_replace,false)) then
    raise sqlstate 'PT409' using message='CONFIRM_DRAFT_REPLACE';
  end if;
  if p_mode='EDIT' and (p_seed,p_method,p_max_size) is distinct from (v_plan.seed,v_plan.method,v_plan.max_size) then
    raise sqlstate '22023' using message='INVALID_TEAM_PLAN';
  end if;
  if p_mode='EDIT' and exists (
    (select id from unitera_private.teams where event_id=p_event_id
      except select (entry->>'id')::uuid from jsonb_array_elements(p_teams) entry)
    union all
    (select (entry->>'id')::uuid from jsonb_array_elements(p_teams) entry
      except select id from unitera_private.teams where event_id=p_event_id)
  ) then raise sqlstate '22023' using message='INVALID_TEAM_PLAN'; end if;
  if v_plan.state='PUBLISHED' and v_reason is null then raise sqlstate '22023' using message='TEAM_REASON_REQUIRED'; end if;
  if exists (
    select lower(btrim(entry->>'name')) from jsonb_array_elements(p_teams) entry
    group by 1 having count(*)>1
  ) or exists (
    select entry->>'id' from jsonb_array_elements(p_teams) entry group by 1 having count(*)>1
  ) then raise sqlstate '22023' using message='INVALID_TEAM_PLAN'; end if;

  insert into unitera_private.team_plans(event_id,max_size,method,seed,pool_version)
    values(p_event_id,p_max_size,p_method,p_seed,v_pool)
    on conflict(event_id) do update set max_size=excluded.max_size,method=excluded.method,seed=excluded.seed,
      pool_version=excluded.pool_version,version=team_plans.version+1;
  delete from unitera_private.team_members where event_id=p_event_id;
  if p_mode='GENERATE' then delete from unitera_private.teams where event_id=p_event_id; end if;
  for v_team in select entry,ordinality from jsonb_array_elements(p_teams) with ordinality as source(entry,ordinality) loop
    v_name:=btrim(v_team.entry->>'name');
    v_no:=v_no+1;
    if coalesce(char_length(v_name),0) not between 1 and 100 or
      jsonb_typeof(v_team.entry->'memberIds') is distinct from 'array' or
      not coalesce((v_team.entry->'memberIds') ? (v_team.entry->>'captainId'),false) then
      raise sqlstate '22023' using message='INVALID_TEAM_PLAN';
    end if;
    if p_mode='GENERATE' then
      insert into unitera_private.teams(id,event_id,team_no,name,color)
        values((v_team.entry->>'id')::uuid,p_event_id,v_no,v_name,v_team.entry->>'color');
    else
      update unitera_private.teams set name=v_name,color=v_team.entry->>'color'
        where event_id=p_event_id and id=(v_team.entry->>'id')::uuid;
    end if;
    insert into unitera_private.team_members(event_id,team_id,registration_id,captain)
      select p_event_id,(v_team.entry->>'id')::uuid,member::uuid,member=v_team.entry->>'captainId'
      from jsonb_array_elements_text(v_team.entry->'memberIds') member;
  end loop;
  if not unitera_private.team_roster_valid(p_event_id) then raise sqlstate '22023' using message='INVALID_TEAM_ROSTER'; end if;
  perform unitera_private.record_team_change(p_event_id,case when p_mode='GENERATE' then 'TEAM_DRAFT_GENERATED' else 'TEAM_ROSTER_EDITED' end,v_reason);
  return unitera_private.get_team_planning(p_event_id);
end
$$;

create function unitera_private.publish_teams(p_event_id uuid,p_version integer,p_pool_version text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_event unitera_private.events%rowtype;
declare v_plan unitera_private.team_plans%rowtype;
begin
  if not unitera_private.can_manage(p_event_id) then raise sqlstate '42501' using message='FORBIDDEN'; end if;
  select * into v_event from unitera_private.events where id=p_event_id for update;
  select * into v_plan from unitera_private.team_plans where event_id=p_event_id;
  if v_plan.state is distinct from 'DRAFT' or p_version is distinct from v_plan.version then
    raise sqlstate 'PT409' using message='TEAM_CHANGED';
  end if;
  if v_event.status is distinct from 'PUBLISHED' or v_event.roster_locked_at is not null
    or (not v_event.registration_closed and now()<v_event.registration_closes_at) then
    raise sqlstate 'PT409' using message='CLOSE_REGISTRATION_FIRST';
  end if;
  if p_pool_version is distinct from v_plan.pool_version or p_pool_version is distinct from unitera_private.pool_version(p_event_id) then
    raise sqlstate 'PT409' using message='POOL_CHANGED';
  end if;
  if not unitera_private.team_roster_valid(p_event_id) then raise sqlstate '22023' using message='INVALID_TEAM_ROSTER'; end if;
  update unitera_private.team_plans set state='PUBLISHED',published_at=clock_timestamp(),version=version+1
    where event_id=p_event_id;
  perform unitera_private.record_team_change(p_event_id,'TEAM_ROSTER_PUBLISHED',null);
  return true;
end
$$;

create function unitera_private.get_my_team(p_event_id uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id',t.id,'name',t.name,'number',t.team_no,'color',t.color,
    'state',p.state,'needsReview',p.state<>'LOCKED' and p.pool_version<>unitera_private.pool_version(p_event_id),
    'members',coalesce((select jsonb_agg(jsonb_build_object(
      'name',r.full_name,'department',d.name,'captain',m.captain
    ) order by m.captain desc,r.full_name,m.registration_id)
    from unitera_private.team_members m
    join unitera_private.registrations r on r.event_id=m.event_id and r.id=m.registration_id
    join unitera_private.departments d on d.event_id=r.event_id and d.id=r.department_id
    where m.event_id=p_event_id and m.team_id=t.id and r.status='APPROVED'),'[]'::jsonb))
  from unitera_private.team_plans p
  join unitera_private.team_members own on own.event_id=p.event_id
  join unitera_private.teams t on t.event_id=own.event_id and t.id=own.team_id
  join unitera_private.registrations r on r.event_id=own.event_id and r.id=own.registration_id
  where p.event_id=p_event_id and p.state in ('PUBLISHED','LOCKED') and r.status='APPROVED'
    and r.user_id=unitera_private.actor_id() and unitera_private.verified_email() is not null
$$;

create function api.get_team_planning(p_event_id uuid) returns jsonb
language sql stable set search_path='' begin atomic select unitera_private.get_team_planning(p_event_id); end;
create function api.save_teams(
  p_event_id uuid,p_version integer,p_pool_version text,p_method text,p_seed text,p_max_size integer,
  p_teams jsonb,p_mode text,p_confirm_replace boolean default false,p_reason text default null
) returns jsonb language sql set search_path=''
begin atomic select unitera_private.save_teams(p_event_id,p_version,p_pool_version,p_method,p_seed,p_max_size,p_teams,p_mode,p_confirm_replace,p_reason); end;
create function api.publish_teams(p_event_id uuid,p_version integer,p_pool_version text) returns boolean
language sql set search_path='' begin atomic select unitera_private.publish_teams(p_event_id,p_version,p_pool_version); end;
create function api.get_my_team(p_event_id uuid) returns jsonb
language sql stable set search_path='' begin atomic select unitera_private.get_my_team(p_event_id); end;

grant create on schema unitera_private to unitera_executor;
alter function unitera_private.eligible_team_pool(uuid) owner to unitera_executor;
alter function unitera_private.pool_version(uuid) owner to unitera_executor;
alter function unitera_private.team_roster_valid(uuid) owner to unitera_executor;
alter function unitera_private.get_team_planning(uuid) owner to unitera_executor;
alter function unitera_private.record_team_change(uuid,text,text) owner to unitera_executor;
alter function unitera_private.save_teams(uuid,integer,text,text,text,integer,jsonb,text,boolean,text) owner to unitera_executor;
alter function unitera_private.publish_teams(uuid,integer,text) owner to unitera_executor;
alter function unitera_private.get_my_team(uuid) owner to unitera_executor;
revoke create on schema unitera_private from unitera_executor;
grant execute on function
  api.get_team_planning(uuid),unitera_private.get_team_planning(uuid),
  api.save_teams(uuid,integer,text,text,text,integer,jsonb,text,boolean,text),unitera_private.save_teams(uuid,integer,text,text,text,integer,jsonb,text,boolean,text),
  api.publish_teams(uuid,integer,text),unitera_private.publish_teams(uuid,integer,text),
  api.get_my_team(uuid),unitera_private.get_my_team(uuid)
to authenticated;
