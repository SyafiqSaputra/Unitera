create or replace function unitera_private.get_my_team(p_event_id uuid) returns jsonb
language sql stable security definer set search_path='' as $$
  select jsonb_build_object('id',t.id,'name',t.name,'number',t.team_no,'color',t.color,
    'state',p.state,'needsReview',stale.value,
    'members',case when stale.value then '[]'::jsonb else coalesce((select jsonb_agg(jsonb_build_object(
      'name',r.full_name,'department',d.name,'captain',m.captain
    ) order by m.captain desc,r.full_name,m.registration_id)
    from unitera_private.team_members m
    join unitera_private.registrations r on r.event_id=m.event_id and r.id=m.registration_id
    join unitera_private.departments d on d.event_id=r.event_id and d.id=r.department_id
    where m.event_id=p_event_id and m.team_id=t.id and r.status='APPROVED'),'[]'::jsonb) end)
  from unitera_private.team_plans p
  join unitera_private.events e on e.id=p.event_id
  join unitera_private.team_members own on own.event_id=p.event_id
  join unitera_private.teams t on t.event_id=own.event_id and t.id=own.team_id
  join unitera_private.registrations r on r.event_id=own.event_id and r.id=own.registration_id
  cross join lateral (select p.state<>'LOCKED' and p.pool_version<>unitera_private.pool_version(p_event_id) as value) stale
  where p.event_id=p_event_id and p.state in ('PUBLISHED','LOCKED') and r.status='APPROVED'
    and e.status in ('PUBLISHED','ONGOING','COMPLETED')
    and r.user_id=unitera_private.actor_id() and unitera_private.verified_email() is not null
$$;

create function unitera_private.guard_event_schedule_window() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if exists (
    select 1 from unitera_private.schedule_plans p join unitera_private.mission_sessions s
      on s.event_id=p.event_id and s.revision=p.published_revision
    where p.event_id=new.id and (s.starts_at<new.starts_at or s.ends_at>new.ends_at)
  ) then raise sqlstate '22023' using message='SCHEDULE_OUTSIDE_EVENT'; end if;
  return new;
end
$$;
grant create on schema unitera_private to unitera_executor;
alter function unitera_private.guard_event_schedule_window() owner to unitera_executor;
revoke create on schema unitera_private from unitera_executor;
revoke all on function unitera_private.guard_event_schedule_window() from public,anon,authenticated;
create trigger guard_event_schedule_window
  before update of starts_at,ends_at on unitera_private.events for each row
  when (old.starts_at is distinct from new.starts_at or old.ends_at is distinct from new.ends_at)
  execute function unitera_private.guard_event_schedule_window();
