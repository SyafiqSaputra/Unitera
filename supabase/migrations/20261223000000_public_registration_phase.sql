create or replace function unitera_private.public_event(p_slug text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', e.id, 'slug', e.slug, 'name', e.name, 'description', e.description, 'location', e.location,
    'timezone', e.timezone, 'startsAt', e.starts_at, 'endsAt', e.ends_at,
    'registrationOpensAt', e.registration_opens_at, 'registrationClosesAt', e.registration_closes_at,
    'registrationOpen', phase.value = 'OPEN',
    'registrationPhase', phase.value,
    'terms', e.terms, 'termsVersion', e.terms_version, 'capacity', e.capacity,
    'availableSlots', greatest(0, e.capacity - (select count(*) from unitera_private.registrations r where r.event_id = e.id and r.status = 'APPROVED')),
    'departments', coalesce((select jsonb_agg(jsonb_build_object('id', d.id, 'name', d.name) order by d.name)
      from unitera_private.departments d where d.event_id = e.id and d.active), '[]'::jsonb)
  ) from unitera_private.events e
  cross join lateral (values (case
    when e.status = 'ONGOING' then 'ONGOING'
    when e.registration_closed or now() >= e.registration_closes_at then 'CLOSED'
    when now() < e.registration_opens_at then 'UPCOMING'
    else 'OPEN'
  end)) as phase(value)
  where e.status in ('PUBLISHED','ONGOING') and (p_slug is null or e.slug = p_slug)
$$;
