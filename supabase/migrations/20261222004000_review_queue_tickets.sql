alter table unitera_private.events
  add column review_cutoff_at timestamptz,
  add column roster_locked_at timestamptz,
  add constraint valid_review_cutoff check (
    review_cutoff_at is null or review_cutoff_at between registration_closes_at and starts_at
  );

alter table unitera_private.registrations
  add column waitlisted_at timestamptz,
  add column reviewed_at timestamptz,
  add column reviewed_by uuid references auth.users(id),
  add column review_reason text check (char_length(review_reason) <= 500),
  add constraint queue_has_timestamp check (status <> 'WAITLISTED' or waitlisted_at is not null),
  add constraint registrations_event_id_unique unique (event_id,id);

create index registrations_event_status on unitera_private.registrations(event_id,status,submitted_at,id);
create index registrations_queue_order on unitera_private.registrations(event_id,waitlisted_at,id)
  where status='WAITLISTED';

create table unitera_private.tickets (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null,
  registration_id uuid not null unique,
  ticket_no text not null unique default ('TKT-' || upper(replace(gen_random_uuid()::text,'-',''))),
  status text not null default 'ACTIVE' check (status in ('ACTIVE','REVOKED')),
  issued_at timestamptz not null default now(),
  revoked_at timestamptz,
  check ((status='REVOKED') = (revoked_at is not null)),
  foreign key(event_id,registration_id) references unitera_private.registrations(event_id,id)
);

create table unitera_private.ticket_secrets (
  ticket_id uuid primary key references unitera_private.tickets(id),
  token uuid not null unique default gen_random_uuid()
);

create table unitera_private.review_requests (
  event_id uuid not null references unitera_private.events(id),
  actor_id uuid not null references auth.users(id),
  request_key uuid not null,
  request_hash bytea not null,
  result jsonb not null,
  created_at timestamptz not null default now(),
  primary key(event_id,actor_id,request_key)
);

do $scope$
declare relation text;
begin
  foreach relation in array array['tickets','ticket_secrets','review_requests'] loop
    execute format('alter table unitera_private.%I enable row level security',relation);
    execute format('alter table unitera_private.%I force row level security',relation);
    execute format('create policy unitera_executor_access on unitera_private.%I for all to unitera_executor using (true) with check (true)',relation);
  end loop;
end
$scope$;

grant select,insert on unitera_private.tickets,unitera_private.ticket_secrets,unitera_private.review_requests to unitera_executor;
grant update (status,revoked_at) on unitera_private.tickets to unitera_executor;

-- Read-only managed Auth bridge. The event role's executor has no direct Auth schema access.
create function unitera_private.is_active_registration_identity(p_user_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.users u
    join unitera_private.profiles p on p.user_id=u.id and p.active
    where u.id=p_user_id and u.email_confirmed_at is not null and (u.banned_until is null or u.banned_until<=now())
  )
$$;
grant execute on function unitera_private.is_active_registration_identity(uuid) to unitera_executor;

create function unitera_private.first_eligible_in_queue(p_event_id uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select r.id from unitera_private.registrations r
  where r.event_id=p_event_id and r.status='WAITLISTED'
    and unitera_private.is_active_registration_identity(r.user_id)
  order by r.waitlisted_at,r.id limit 1
$$;

create function unitera_private.list_event_registrations(
  p_event_id uuid,p_search text,p_status text,p_department uuid,p_limit integer,p_offset integer
) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_event unitera_private.events%rowtype;
begin
  if not unitera_private.can_manage(p_event_id) then raise sqlstate '42501' using message='FORBIDDEN'; end if;
  if char_length(p_search)>120 or (p_status is not null and p_status not in ('PENDING','WAITLISTED','APPROVED','REJECTED','CANCELLED'))
    or p_limit is null or p_limit not between 1 and 100 or p_offset is null or p_offset<0 then
    raise sqlstate '22023' using message='INVALID_REVIEW_FILTER';
  end if;
  select * into v_event from unitera_private.events where id=p_event_id;
  if not found then raise sqlstate 'P0002' using message='NOT_FOUND'; end if;
  return (
    with scoped as (
      select r.id,r.registration_no,r.full_name,r.employee_id,r.status,r.submitted_at,r.waitlisted_at,r.version,d.name as department
      from unitera_private.registrations r
      join unitera_private.departments d on d.event_id=r.event_id and d.id=r.department_id
      where r.event_id=p_event_id and (p_department is null or p_department=r.department_id)
        and (p_search is null or strpos(lower(r.registration_no),lower(p_search))>0
          or strpos(lower(r.full_name),lower(p_search))>0 or strpos(lower(r.employee_id),lower(p_search))>0)
    ), matching as (
      select * from scoped where p_status is null or status=p_status
    ), windowed as (
      select * from matching
      order by case when p_status='WAITLISTED' then waitlisted_at end asc,
        case when p_status='WAITLISTED' then id end asc,submitted_at desc,id desc
      limit p_limit offset p_offset
    )
    select jsonb_build_object(
      'eventName',v_event.name,'capacity',v_event.capacity,'eventVersion',v_event.version,
      'reviewCutoff',coalesce(v_event.review_cutoff_at,v_event.starts_at),
      'reviewOpen',v_event.status='PUBLISHED' and v_event.roster_locked_at is null and now()<coalesce(v_event.review_cutoff_at,v_event.starts_at),
      'confirmed',(select count(*) from unitera_private.registrations where event_id=p_event_id and status='APPROVED'),
      'firstEligible',unitera_private.first_eligible_in_queue(p_event_id),
      'total',(select count(*) from matching),
      'departments',coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',name) order by name) from unitera_private.departments where event_id=p_event_id),'[]'::jsonb),
      'counts',coalesce((select jsonb_object_agg(status,count) from (select status,count(*) from scoped group by status) counts),'{}'::jsonb),
      'rows',coalesce((select jsonb_agg(jsonb_build_object(
        'id',id,'registrationNo',registration_no,'name',full_name,'status',status,'department',department,
        'version',version,'submittedAt',submitted_at,'waitlistedAt',waitlisted_at
      ) order by case when p_status='WAITLISTED' then waitlisted_at end asc,
        case when p_status='WAITLISTED' then id end asc,submitted_at desc,id desc) from windowed),'[]'::jsonb)
    )
  );
end
$$;

create function unitera_private.event_registration_detail(p_event_id uuid,p_registration_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not unitera_private.can_manage(p_event_id) then raise sqlstate '42501' using message='FORBIDDEN'; end if;
  return (
    select jsonb_build_object('id',r.id,'registrationNo',r.registration_no,'name',r.full_name,
      'employeeId',r.employee_id,'email',r.verified_email_snapshot,'phone',r.phone,
      'department',d.name,'reason',r.review_reason,'status',r.status,'version',r.version,
      'reviewOpen',e.status='PUBLISHED' and e.roster_locked_at is null and now()<coalesce(e.review_cutoff_at,e.starts_at))
    from unitera_private.registrations r
    join unitera_private.events e on e.id=r.event_id
    join unitera_private.departments d on d.event_id=r.event_id and d.id=r.department_id
    where r.event_id=p_event_id and r.id=p_registration_id
  );
end
$$;

create function unitera_private.set_review_cutoff(p_event_id uuid,p_version integer,p_cutoff timestamptz) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not unitera_private.can_manage(p_event_id) then raise sqlstate '42501' using message='FORBIDDEN'; end if;
  update unitera_private.events set review_cutoff_at=p_cutoff,version=version+1
    where id=p_event_id and version=p_version and roster_locked_at is null and status in ('DRAFT','PUBLISHED');
  if not found then raise sqlstate 'PT409' using message='EVENT_CHANGED'; end if;
  insert into unitera_private.audit_log(event_id,actor_id,action,object_id)
    values(p_event_id,unitera_private.actor_id(),'REVIEW_CUTOFF_UPDATED',p_event_id);
  return true;
end
$$;

create function unitera_private.process_registration_review(
  p_event_id uuid,p_registration_id uuid,p_key uuid,p_version integer,
  p_action text,p_eligibility boolean,p_reason text
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_actor uuid := unitera_private.actor_id();
  v_event unitera_private.events%rowtype;
  v_registration unitera_private.registrations%rowtype;
  v_request unitera_private.review_requests%rowtype;
  v_fingerprint bytea;
  v_reason text := nullif(btrim(p_reason),'');
  v_status text;
  v_available boolean;
  v_head uuid;
  v_ticket_id uuid;
  v_result jsonb;
begin
  if not unitera_private.can_manage(p_event_id) then raise sqlstate '42501' using message='FORBIDDEN'; end if;
  if p_key is null or p_version is null or p_version < 1 or p_action is null
    or p_action not in ('APPROVE','REJECT','PROMOTE','CANCEL') or char_length(v_reason)>500 then
    raise sqlstate '22023' using message='INVALID_REVIEW';
  end if;
  select * into v_event from unitera_private.events where id=p_event_id for update;
  if not found then raise sqlstate 'P0002' using message='NOT_FOUND'; end if;
  v_fingerprint := sha256(convert_to(jsonb_build_array(p_registration_id,p_version,p_action,coalesce(p_eligibility,false),v_reason)::text,'UTF8'));
  select * into v_request from unitera_private.review_requests
    where event_id=p_event_id and actor_id=v_actor and request_key=p_key;
  if found then
    if v_request.request_hash<>v_fingerprint then raise sqlstate 'PT409' using message='REVIEW_KEY_REUSED'; end if;
    return v_request.result;
  end if;
  if v_event.status<>'PUBLISHED' or v_event.roster_locked_at is not null
    or clock_timestamp()>=coalesce(v_event.review_cutoff_at,v_event.starts_at) then
    raise sqlstate 'PT409' using message='REVIEW_CLOSED';
  end if;
  select * into v_registration from unitera_private.registrations
    where event_id=p_event_id and id=p_registration_id for update;
  if not found then raise sqlstate 'P0002' using message='NOT_FOUND'; end if;
  if v_registration.version<>p_version then raise sqlstate 'PT409' using message='REVIEW_CHANGED'; end if;

  case p_action
    when 'APPROVE' then
      if v_registration.status<>'PENDING' then raise sqlstate 'PT409' using message='INVALID_TRANSITION'; end if;
      if not coalesce(p_eligibility,false) or not unitera_private.is_active_registration_identity(v_registration.user_id) then
        raise sqlstate '22023' using message='ELIGIBILITY_REQUIRED';
      end if;
      v_available := (select count(*) from unitera_private.registrations where event_id=p_event_id and status='APPROVED') < v_event.capacity;
      v_head := unitera_private.first_eligible_in_queue(p_event_id);
      v_status := case when v_available and v_head is null then 'APPROVED' else 'WAITLISTED' end;
    when 'PROMOTE' then
      if v_registration.status<>'WAITLISTED' then raise sqlstate 'PT409' using message='INVALID_TRANSITION'; end if;
      v_available := (select count(*) from unitera_private.registrations where event_id=p_event_id and status='APPROVED') < v_event.capacity;
      if not v_available then raise sqlstate 'PT409' using message='NO_AVAILABLE_SLOT'; end if;
      v_head := unitera_private.first_eligible_in_queue(p_event_id);
      if v_head is distinct from p_registration_id then raise sqlstate 'PT409' using message='QUEUE_PRIORITY'; end if;
      v_status := 'APPROVED';
    when 'REJECT' then
      if v_registration.status<>'PENDING' then raise sqlstate 'PT409' using message='INVALID_TRANSITION'; end if;
      if v_reason is null then raise sqlstate '22023' using message='REVIEW_REASON_REQUIRED'; end if;
      v_status := 'REJECTED';
    when 'CANCEL' then
      if v_registration.status not in ('PENDING','WAITLISTED','APPROVED') then
        raise sqlstate 'PT409' using message='INVALID_TRANSITION';
      end if;
      if v_reason is null then raise sqlstate '22023' using message='REVIEW_REASON_REQUIRED'; end if;
      v_status := 'CANCELLED';
  end case;

  update unitera_private.registrations set status=v_status,
    waitlisted_at=case when v_status='WAITLISTED' then clock_timestamp() else waitlisted_at end,
    reviewed_at=clock_timestamp(),reviewed_by=v_actor,
    review_reason=case when p_action in ('REJECT','CANCEL') then v_reason else null end,version=version+1
    where id=p_registration_id returning * into v_registration;

  if v_status='APPROVED' then
    insert into unitera_private.tickets(event_id,registration_id)
      values(p_event_id,p_registration_id) returning id into v_ticket_id;
    insert into unitera_private.ticket_secrets(ticket_id) values(v_ticket_id);
  elsif v_status='CANCELLED' then
    update unitera_private.tickets set status='REVOKED',revoked_at=clock_timestamp()
      where event_id=p_event_id and registration_id=p_registration_id and status='ACTIVE';
  end if;

  insert into unitera_private.audit_log(event_id,actor_id,action,object_id)
    values(p_event_id,v_actor,'REGISTRATION_' || case when p_action='PROMOTE' then 'PROMOTED' else v_status end,p_registration_id);
  v_result := jsonb_build_object('id',v_registration.id,'registrationNo',v_registration.registration_no,'status',v_status,'version',v_registration.version);
  insert into unitera_private.review_requests(event_id,actor_id,request_key,request_hash,result)
    values(p_event_id,v_actor,p_key,v_fingerprint,v_result);
  return v_result;
end
$$;

create or replace function unitera_private.own_registration(p_event_id uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id',r.id,'registrationNo',r.registration_no,'status',r.status,
    'name',r.full_name,'employeeId',r.employee_id,'phone',r.phone,'department',d.name,
    'workArea',r.work_area,'version',r.version,'reason',case when r.status='REJECTED' then r.review_reason end)
  from unitera_private.registrations r
  join unitera_private.departments d on d.event_id=r.event_id and d.id=r.department_id
  where r.user_id=unitera_private.actor_id() and r.event_id=p_event_id and unitera_private.verified_email() is not null
$$;

create function unitera_private.own_ticket(p_event_id uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('ticketNo',t.ticket_no,'name',r.full_name,'department',d.name,
    'eventName',e.name,'issuedAt',t.issued_at,'token',s.token)
  from unitera_private.tickets t
  join unitera_private.ticket_secrets s on s.ticket_id=t.id
  join unitera_private.registrations r on r.event_id=t.event_id and r.id=t.registration_id
  join unitera_private.events e on e.id=t.event_id
  join unitera_private.departments d on d.event_id=r.event_id and d.id=r.department_id
  where t.event_id=p_event_id and t.status='ACTIVE' and r.status='APPROVED'
    and e.status in ('PUBLISHED','ONGOING','COMPLETED')
    and r.user_id=unitera_private.actor_id() and unitera_private.verified_email() is not null
$$;

create function api.list_event_registrations(
  p_event_id uuid,p_search text default null,p_status text default null,p_department uuid default null,
  p_limit integer default 20,p_offset integer default 0
) returns jsonb language sql stable set search_path = ''
begin atomic select unitera_private.list_event_registrations(p_event_id,p_search,p_status,p_department,p_limit,p_offset); end;
create function api.get_event_registration(p_event_id uuid,p_registration_id uuid) returns jsonb
language sql stable set search_path = ''
begin atomic select unitera_private.event_registration_detail(p_event_id,p_registration_id); end;
create function api.set_review_cutoff(p_event_id uuid,p_version integer,p_cutoff timestamptz) returns boolean
language sql set search_path = ''
begin atomic select unitera_private.set_review_cutoff(p_event_id,p_version,p_cutoff); end;
create function api.process_registration_review(
  p_event_id uuid,p_registration_id uuid,p_key uuid,p_version integer,p_action text,
  p_eligibility boolean default false,p_reason text default null
) returns jsonb language sql set search_path = ''
begin atomic select unitera_private.process_registration_review(p_event_id,p_registration_id,p_key,p_version,p_action,p_eligibility,p_reason); end;
create function api.get_my_ticket(p_event_id uuid) returns jsonb language sql stable set search_path = ''
begin atomic select unitera_private.own_ticket(p_event_id); end;

grant create on schema unitera_private to unitera_executor;
alter function unitera_private.first_eligible_in_queue(uuid) owner to unitera_executor;
alter function unitera_private.list_event_registrations(uuid,text,text,uuid,integer,integer) owner to unitera_executor;
alter function unitera_private.event_registration_detail(uuid,uuid) owner to unitera_executor;
alter function unitera_private.set_review_cutoff(uuid,integer,timestamptz) owner to unitera_executor;
alter function unitera_private.process_registration_review(uuid,uuid,uuid,integer,text,boolean,text) owner to unitera_executor;
alter function unitera_private.own_ticket(uuid) owner to unitera_executor;
revoke create on schema unitera_private from unitera_executor;

grant execute on function
  api.list_event_registrations(uuid,text,text,uuid,integer,integer),unitera_private.list_event_registrations(uuid,text,text,uuid,integer,integer),
  api.get_event_registration(uuid,uuid),unitera_private.event_registration_detail(uuid,uuid),
  api.set_review_cutoff(uuid,integer,timestamptz),unitera_private.set_review_cutoff(uuid,integer,timestamptz),
  api.process_registration_review(uuid,uuid,uuid,integer,text,boolean,text),unitera_private.process_registration_review(uuid,uuid,uuid,integer,text,boolean,text),
  api.get_my_ticket(uuid),unitera_private.own_ticket(uuid)
to authenticated;
