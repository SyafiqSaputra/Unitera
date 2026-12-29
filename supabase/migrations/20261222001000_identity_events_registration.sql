create role unitera_executor nologin noinherit;
grant unitera_executor to postgres;
grant usage on schema unitera_private, auth to unitera_executor;
grant select (id, email, email_confirmed_at, banned_until) on auth.users to unitera_executor;

create table unitera_private.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  active boolean not null default true
);

create table unitera_private.global_roles (
  user_id uuid primary key references unitera_private.profiles(user_id),
  role text not null check (role = 'SUPER_ADMIN'),
  active boolean not null default true
);

create table unitera_private.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  name text not null check (char_length(btrim(name)) between 1 and 140),
  description text not null default '' check (char_length(description) <= 3000),
  location text not null check (char_length(btrim(location)) between 1 and 200),
  timezone text not null,
  capacity integer not null check (capacity > 0),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  registration_opens_at timestamptz not null,
  registration_closes_at timestamptz not null,
  terms_version integer not null default 1 check (terms_version > 0),
  terms text not null check (char_length(btrim(terms)) between 1 and 8000),
  status text not null default 'DRAFT' check (status in ('DRAFT','PUBLISHED','ONGOING','COMPLETED','ARCHIVED','CANCELLED')),
  registration_closed boolean not null default false,
  version integer not null default 1,
  check (ends_at > starts_at),
  check (registration_closes_at > registration_opens_at and registration_closes_at <= starts_at)
);

create unique index events_one_active on unitera_private.events ((true))
where status in ('PUBLISHED','ONGOING');

create table unitera_private.departments (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references unitera_private.events(id),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  active boolean not null default true,
  unique (event_id, id),
  unique (event_id, name)
);

create table unitera_private.event_roles (
  event_id uuid not null references unitera_private.events(id),
  user_id uuid not null references unitera_private.profiles(user_id),
  role text not null check (role in ('EVENT_ADMIN','REGISTRATION_STAFF','MISSION_JUDGE')),
  active boolean not null default true,
  primary key (event_id, user_id, role)
);

create table unitera_private.registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references unitera_private.events(id),
  user_id uuid not null references unitera_private.profiles(user_id),
  registration_no text not null default ('REG-' || upper(replace(gen_random_uuid()::text, '-', ''))),
  full_name text not null check (char_length(btrim(full_name)) between 1 and 160),
  employee_id text not null check (char_length(btrim(employee_id)) between 1 and 80),
  employee_id_norm text generated always as (upper(btrim(employee_id))) stored,
  department_id uuid not null,
  phone text not null check (phone ~ '^\+?[0-9]{8,15}$'),
  work_area text check (char_length(work_area) <= 160),
  team_preference text check (char_length(team_preference) <= 500),
  verified_email_snapshot text not null,
  terms_version integer not null,
  consent_at timestamptz not null default now(),
  status text not null default 'PENDING' check (status in ('PENDING','APPROVED','WAITLISTED','REJECTED','CANCELLED')),
  submitted_at timestamptz not null default now(),
  version integer not null default 1,
  unique (event_id, user_id),
  unique (event_id, employee_id_norm),
  unique (event_id, registration_no),
  foreign key (event_id, department_id) references unitera_private.departments(event_id, id)
);

create table unitera_private.registration_requests (
  event_id uuid not null references unitera_private.events(id),
  user_id uuid not null references unitera_private.profiles(user_id),
  request_key uuid not null,
  registration_id uuid not null references unitera_private.registrations(id),
  primary key (event_id, user_id),
  unique (registration_id)
);

create table unitera_private.staff_invitations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references unitera_private.events(id),
  email text not null check (email = lower(btrim(email)) and char_length(email) <= 254),
  role text not null check (role in ('REGISTRATION_STAFF','MISSION_JUDGE')),
  status text not null default 'PENDING' check (status in ('PENDING','SENT','FAILED','ACCEPTED','REVOKED')),
  invited_by uuid not null references auth.users(id),
  expires_at timestamptz not null,
  accepted_by uuid references auth.users(id),
  request_key uuid not null,
  unique (event_id, email, role),
  unique (event_id, invited_by, request_key)
);

create table unitera_private.audit_log (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references unitera_private.events(id),
  actor_id uuid not null references auth.users(id),
  action text not null,
  object_id uuid,
  happened_at timestamptz not null default now()
);

do $matrix$
declare relation text;
begin
  foreach relation in array array[
    'profiles','global_roles','events','departments','event_roles',
    'registrations','registration_requests','staff_invitations','audit_log'
  ] loop
    execute format('alter table unitera_private.%I enable row level security', relation);
    execute format('alter table unitera_private.%I force row level security', relation);
    execute format('create policy unitera_executor_access on unitera_private.%I for all to unitera_executor using (true) with check (true)', relation);
  end loop;
end
$matrix$;

grant select on unitera_private.profiles, unitera_private.global_roles, unitera_private.events,
  unitera_private.departments, unitera_private.event_roles, unitera_private.registrations,
  unitera_private.registration_requests, unitera_private.staff_invitations to unitera_executor;
grant insert on unitera_private.profiles, unitera_private.events, unitera_private.departments,
  unitera_private.event_roles, unitera_private.registrations, unitera_private.registration_requests,
  unitera_private.staff_invitations, unitera_private.audit_log to unitera_executor;
grant update on unitera_private.events, unitera_private.departments, unitera_private.event_roles,
  unitera_private.registrations, unitera_private.staff_invitations to unitera_executor;

create function unitera_private.verified_email() returns text
language sql stable security definer set search_path = '' as $$
  select u.email from auth.users u
  left join unitera_private.profiles p on p.user_id = u.id
  where u.id = auth.uid() and u.email_confirmed_at is not null
    and (u.banned_until is null or u.banned_until <= now())
    and coalesce(p.active, true)
$$;

create function unitera_private.can_manage(p_event_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select unitera_private.verified_email() is not null and (
    exists (select 1 from unitera_private.global_roles where user_id = auth.uid() and active)
    or exists (select 1 from unitera_private.event_roles
      where event_id = p_event_id and user_id = auth.uid() and role = 'EVENT_ADMIN' and active)
  )
$$;

create function unitera_private.account_context() returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when unitera_private.verified_email() is null then null else
    jsonb_build_object(
      'email', unitera_private.verified_email(),
      'superAdmin', exists(select 1 from unitera_private.global_roles where user_id = auth.uid() and active),
      'roles', coalesce((select jsonb_agg(jsonb_build_object('eventId', event_id, 'role', role) order by event_id, role)
        from unitera_private.event_roles where user_id = auth.uid() and active), '[]'::jsonb)
    )
  end
$$;

create function unitera_private.public_event(p_slug text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', e.id, 'slug', e.slug, 'name', e.name, 'description', e.description, 'location', e.location,
    'timezone', e.timezone, 'startsAt', e.starts_at, 'endsAt', e.ends_at,
    'registrationOpensAt', e.registration_opens_at, 'registrationClosesAt', e.registration_closes_at,
    'registrationOpen', e.status = 'PUBLISHED' and not e.registration_closed and now() >= e.registration_opens_at and now() < e.registration_closes_at,
    'terms', e.terms, 'termsVersion', e.terms_version, 'capacity', e.capacity,
    'availableSlots', greatest(0, e.capacity - (select count(*) from unitera_private.registrations r where r.event_id = e.id and r.status = 'APPROVED')),
    'departments', coalesce((select jsonb_agg(jsonb_build_object('id', d.id, 'name', d.name) order by d.name)
      from unitera_private.departments d where d.event_id = e.id and d.active), '[]'::jsonb)
  ) from unitera_private.events e
  where e.status in ('PUBLISHED','ONGOING') and (p_slug is null or e.slug = p_slug)
$$;

create function unitera_private.admin_events() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', e.id, 'slug', e.slug, 'name', e.name, 'description', e.description, 'location', e.location,
      'timezone', e.timezone, 'capacity', e.capacity, 'startsAt', e.starts_at, 'endsAt', e.ends_at,
      'registrationOpensAt', e.registration_opens_at, 'registrationClosesAt', e.registration_closes_at,
      'status', e.status, 'registrationClosed', e.registration_closed, 'version', e.version,
      'terms', e.terms,
      'departments', coalesce((select jsonb_agg(d.name order by d.name) from unitera_private.departments d
        where d.event_id = e.id and d.active), '[]'::jsonb)
    ) order by e.starts_at desc), '[]'::jsonb)
  from unitera_private.events e where unitera_private.can_manage(e.id)
$$;

create function unitera_private.save_event(p_event_id uuid, p_version integer, p_data jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_event unitera_private.events%rowtype;
  v_departments text[];
begin
  if not unitera_private.can_manage(p_event_id) then
    raise sqlstate '42501' using message = 'FORBIDDEN';
  end if;
  if jsonb_typeof(p_data->'departments') is distinct from 'array'
    or not exists(select 1 from pg_catalog.pg_timezone_names where name = p_data->>'timezone') then
    raise sqlstate '22023' using message = 'INVALID_EVENT';
  end if;
  select array_agg(distinct btrim(value)) into v_departments
    from jsonb_array_elements_text(p_data->'departments');
  if coalesce(cardinality(v_departments), 0) not between 1 and 100
    or exists(select 1 from unnest(v_departments) d where d is null or char_length(d) not between 1 and 120) then
    raise sqlstate '22023' using message = 'INVALID_DEPARTMENTS';
  end if;
  if p_event_id is null then
    insert into unitera_private.events (
      slug, name, description, location, timezone, capacity, starts_at, ends_at,
      registration_opens_at, registration_closes_at, terms
    ) values (
      lower(btrim(p_data->>'slug')), btrim(p_data->>'name'), coalesce(btrim(p_data->>'description'), ''),
      btrim(p_data->>'location'), p_data->>'timezone', (p_data->>'capacity')::integer,
      (p_data->>'startsAt')::timestamptz, (p_data->>'endsAt')::timestamptz,
      (p_data->>'registrationOpensAt')::timestamptz, (p_data->>'registrationClosesAt')::timestamptz,
      btrim(p_data->>'terms')
    ) returning * into v_event;
  else
    select * into v_event from unitera_private.events where id = p_event_id for update;
    if not found then raise sqlstate 'P0002' using message = 'NOT_FOUND'; end if;
    if v_event.version is distinct from p_version or v_event.status not in ('DRAFT','PUBLISHED') then
      raise sqlstate 'PT409' using message = 'EVENT_CHANGED';
    end if;
    if (p_data->>'capacity')::integer < (select count(*) from unitera_private.registrations
      where event_id = p_event_id and status = 'APPROVED') then
      raise sqlstate '22023' using message = 'INVALID_CAPACITY';
    end if;
    update unitera_private.events set
      slug=lower(btrim(p_data->>'slug')), name=btrim(p_data->>'name'),
      description=coalesce(btrim(p_data->>'description'), ''), location=btrim(p_data->>'location'),
      timezone=p_data->>'timezone', capacity=(p_data->>'capacity')::integer,
      starts_at=(p_data->>'startsAt')::timestamptz, ends_at=(p_data->>'endsAt')::timestamptz,
      registration_opens_at=(p_data->>'registrationOpensAt')::timestamptz,
      registration_closes_at=(p_data->>'registrationClosesAt')::timestamptz,
      terms_version=terms_version + case when terms is distinct from btrim(p_data->>'terms') then 1 else 0 end,
      terms=btrim(p_data->>'terms'), version=version + 1
    where id=p_event_id returning * into v_event;
  end if;
  update unitera_private.departments set active=false where event_id=v_event.id and name <> all(v_departments);
  insert into unitera_private.departments(event_id,name)
    select v_event.id, d from unnest(v_departments) d
    on conflict (event_id,name) do update set active=true;
  insert into unitera_private.audit_log(event_id,actor_id,action,object_id)
    values (v_event.id, auth.uid(), case when p_event_id is null then 'EVENT_CREATED' else 'EVENT_UPDATED' end, v_event.id);
  return jsonb_build_object('id',v_event.id,'version',v_event.version);
end
$$;

create function unitera_private.transition_event(p_event_id uuid, p_version integer, p_action text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_event unitera_private.events%rowtype;
begin
  if not unitera_private.can_manage(p_event_id) then raise sqlstate '42501' using message='FORBIDDEN'; end if;
  select * into v_event from unitera_private.events where id=p_event_id for update;
  if not found then raise sqlstate 'P0002' using message='NOT_FOUND'; end if;
  if v_event.version is distinct from p_version then raise sqlstate 'PT409' using message='EVENT_CHANGED'; end if;
  if p_action='PUBLISH' and v_event.status='DRAFT' then
    update unitera_private.events set status='PUBLISHED',version=version+1 where id=p_event_id returning * into v_event;
  elsif p_action='CLOSE_REGISTRATION' and v_event.status='PUBLISHED' and not v_event.registration_closed then
    update unitera_private.events set registration_closed=true,version=version+1 where id=p_event_id returning * into v_event;
  else
    raise sqlstate 'PT409' using message='INVALID_TRANSITION';
  end if;
  insert into unitera_private.audit_log(event_id,actor_id,action,object_id)
    values (p_event_id,auth.uid(),case when p_action='PUBLISH' then 'EVENT_PUBLISHED' else 'REGISTRATION_CLOSED' end,p_event_id);
  return jsonb_build_object('id',v_event.id,'status',v_event.status,'version',v_event.version);
end
$$;

create function unitera_private.own_registration(p_event_id uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id',r.id,'registrationNo',r.registration_no,'status',r.status,
    'name',r.full_name,'employeeId',r.employee_id,'phone',r.phone,'department',d.name,
    'workArea',r.work_area,'version',r.version)
  from unitera_private.registrations r
  join unitera_private.departments d on d.event_id=r.event_id and d.id=r.department_id
  where r.user_id=auth.uid() and r.event_id=p_event_id and unitera_private.verified_email() is not null
$$;

create function unitera_private.submit_registration(p_event_id uuid,p_request_key uuid,p_data jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_email text := unitera_private.verified_email();
  v_actor uuid := auth.uid();
  v_event unitera_private.events%rowtype;
  v_registered unitera_private.registrations%rowtype;
  v_key uuid;
  v_name text := btrim(p_data->>'name');
  v_employee text := btrim(p_data->>'employeeId');
  v_department uuid := (p_data->>'departmentId')::uuid;
  v_phone text := regexp_replace(btrim(p_data->>'phone'), '[ ()-]', '', 'g');
  v_work_area text := nullif(btrim(p_data->>'workArea'),'');
  v_preference text := nullif(btrim(p_data->>'preference'),'');
  v_terms integer := (p_data->>'termsVersion')::integer;
begin
  if v_email is null then raise sqlstate '42501' using message='VERIFICATION_REQUIRED'; end if;
  if p_request_key is null or not coalesce((p_data->>'consent')::boolean,false) then
    raise sqlstate '22023' using message='CONSENT_REQUIRED';
  end if;
  select * into v_event from unitera_private.events where id=p_event_id for update;
  if not found then raise sqlstate 'P0002' using message='NOT_FOUND'; end if;
  select * into v_registered from unitera_private.registrations where event_id=p_event_id and user_id=v_actor;
  if found then
    select request_key into v_key from unitera_private.registration_requests where event_id=p_event_id and user_id=v_actor;
    if v_key=p_request_key and
      (v_registered.full_name,v_registered.employee_id,v_registered.department_id,v_registered.phone,
       v_registered.work_area,v_registered.team_preference,v_registered.terms_version)
      is not distinct from (v_name,v_employee,v_department,v_phone,v_work_area,v_preference,v_terms) then
      return jsonb_build_object('id',v_registered.id,'registrationNo',v_registered.registration_no,'status',v_registered.status);
    end if;
    raise sqlstate 'PT409' using message='REGISTRATION_EXISTS';
  end if;
  if v_event.status <> 'PUBLISHED' or v_event.registration_closed
    or now() < v_event.registration_opens_at or now() >= v_event.registration_closes_at then
    raise sqlstate 'PT409' using message='REGISTRATION_CLOSED';
  end if;
  if v_event.terms_version is distinct from v_terms then raise sqlstate 'PT409' using message='TERMS_CHANGED'; end if;
  if not exists(select 1 from unitera_private.departments where event_id=p_event_id and id=v_department and active) then
    raise sqlstate '22023' using message='INVALID_DEPARTMENT';
  end if;
  insert into unitera_private.profiles(user_id) values(v_actor) on conflict do nothing;
  insert into unitera_private.registrations(event_id,user_id,full_name,employee_id,department_id,phone,
    work_area,team_preference,verified_email_snapshot,terms_version)
    values(p_event_id,v_actor,v_name,v_employee,v_department,v_phone,v_work_area,v_preference,v_email,v_terms)
    returning * into v_registered;
  insert into unitera_private.registration_requests values(p_event_id,v_actor,p_request_key,v_registered.id);
  return jsonb_build_object('id',v_registered.id,'registrationNo',v_registered.registration_no,'status',v_registered.status);
end
$$;

create function unitera_private.update_contact(p_event_id uuid,p_version integer,p_phone text,p_work_area text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_row unitera_private.registrations%rowtype;
begin
  if unitera_private.verified_email() is null then raise sqlstate '42501' using message='FORBIDDEN'; end if;
  select * into v_row from unitera_private.registrations where event_id=p_event_id and user_id=auth.uid() for update;
  if not found then raise sqlstate 'P0002' using message='NOT_FOUND'; end if;
  if v_row.version is distinct from p_version or v_row.status='CANCELLED'
    or exists(select 1 from unitera_private.events where id=p_event_id and status in ('ARCHIVED','CANCELLED')) then
    raise sqlstate 'PT409' using message='PROFILE_CHANGED';
  end if;
  update unitera_private.registrations set phone=regexp_replace(btrim(p_phone),'[ ()-]','','g'),
    work_area=nullif(btrim(p_work_area),''),version=version+1 where id=v_row.id;
  return unitera_private.own_registration(p_event_id);
end
$$;

-- SQL-standard bodies resolve the private calls at definition time. Only the
-- explicit wrapper and corresponding execute grant are visible to API roles.
create function api.get_public_event(p_slug text default null) returns jsonb language sql stable
set search_path = '' begin atomic select unitera_private.public_event(p_slug); end;
create function api.get_my_account() returns jsonb language sql stable
set search_path = '' begin atomic select unitera_private.account_context(); end;
create function api.list_admin_events() returns jsonb language sql stable
set search_path = '' begin atomic select unitera_private.admin_events(); end;
create function api.save_event(p_event_id uuid,p_version integer,p_data jsonb) returns jsonb language sql
set search_path = '' begin atomic select unitera_private.save_event(p_event_id,p_version,p_data); end;
create function api.transition_event(p_event_id uuid,p_version integer,p_action text) returns jsonb language sql
set search_path = '' begin atomic select unitera_private.transition_event(p_event_id,p_version,p_action); end;
create function api.get_my_registration(p_event_id uuid) returns jsonb language sql stable
set search_path = '' begin atomic select unitera_private.own_registration(p_event_id); end;
create function api.submit_registration(p_event_id uuid,p_request_key uuid,p_data jsonb) returns jsonb language sql
set search_path = '' begin atomic select unitera_private.submit_registration(p_event_id,p_request_key,p_data); end;
create function api.update_my_contact(p_event_id uuid,p_version integer,p_phone text,p_work_area text) returns jsonb language sql
set search_path = '' begin atomic select unitera_private.update_contact(p_event_id,p_version,p_phone,p_work_area); end;

grant create on schema unitera_private to unitera_executor;
alter function unitera_private.verified_email() owner to unitera_executor;
alter function unitera_private.can_manage(uuid) owner to unitera_executor;
alter function unitera_private.account_context() owner to unitera_executor;
alter function unitera_private.public_event(text) owner to unitera_executor;
alter function unitera_private.admin_events() owner to unitera_executor;
alter function unitera_private.save_event(uuid,integer,jsonb) owner to unitera_executor;
alter function unitera_private.transition_event(uuid,integer,text) owner to unitera_executor;
alter function unitera_private.own_registration(uuid) owner to unitera_executor;
alter function unitera_private.submit_registration(uuid,uuid,jsonb) owner to unitera_executor;
alter function unitera_private.update_contact(uuid,integer,text,text) owner to unitera_executor;
revoke create on schema unitera_private from unitera_executor;

grant execute on function api.get_public_event(text),unitera_private.public_event(text) to anon,authenticated;
grant execute on function
  api.get_my_account(),unitera_private.account_context(),
  api.list_admin_events(),unitera_private.admin_events(),
  api.save_event(uuid,integer,jsonb),unitera_private.save_event(uuid,integer,jsonb),
  api.transition_event(uuid,integer,text),unitera_private.transition_event(uuid,integer,text),
  api.get_my_registration(uuid),unitera_private.own_registration(uuid),
  api.submit_registration(uuid,uuid,jsonb),unitera_private.submit_registration(uuid,uuid,jsonb),
  api.update_my_contact(uuid,integer,text,text),unitera_private.update_contact(uuid,integer,text,text)
to authenticated;
