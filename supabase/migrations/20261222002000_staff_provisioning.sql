create function api.create_event(p_data jsonb) returns jsonb language sql
set search_path = '' begin atomic select unitera_private.save_event(null,null,p_data); end;
grant execute on function api.create_event(jsonb) to authenticated;

create or replace function unitera_private.account_context() returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when unitera_private.verified_email() is null then null else
    jsonb_build_object(
      'email', unitera_private.verified_email(),
      'superAdmin', exists(select 1 from unitera_private.global_roles where user_id=auth.uid() and active),
      'pendingStaffInvite', exists(select 1 from unitera_private.staff_invitations i
        join unitera_private.events e on e.id=i.event_id
        where i.email=lower(unitera_private.verified_email()) and i.status='SENT'
          and i.expires_at>now() and e.status in ('DRAFT','PUBLISHED','ONGOING')),
      'roles', coalesce((select jsonb_agg(jsonb_build_object('eventId', event_id, 'role', role) order by event_id, role)
        from unitera_private.event_roles where user_id=auth.uid() and active), '[]'::jsonb)
    )
  end
$$;

create function unitera_private.begin_staff_invite(p_event_id uuid,p_email text,p_role text,p_key uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_invite unitera_private.staff_invitations%rowtype;
  v_email text := lower(btrim(p_email));
begin
  if not unitera_private.can_manage(p_event_id) then raise sqlstate '42501' using message='FORBIDDEN'; end if;
  if p_role is null or p_role not in ('REGISTRATION_STAFF','MISSION_JUDGE') or p_key is null
    or v_email is null or v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then
    raise sqlstate '22023' using message='INVALID_INVITATION';
  end if;
  perform 1 from unitera_private.events where id=p_event_id and status in ('DRAFT','PUBLISHED','ONGOING') for update;
  if not found then raise sqlstate 'PT409' using message='INVALID_TRANSITION'; end if;
  select * into v_invite from unitera_private.staff_invitations
    where event_id=p_event_id and email=v_email and role=p_role for update;
  if found and v_invite.expires_at > now() and v_invite.status in ('SENT','ACCEPTED') then
    return jsonb_build_object('id',v_invite.id,'send',false);
  end if;
  -- Serialize concurrent dispatch attempts while allowing the administrator to
  -- resume a request interrupted before reconciliation.
  if found and v_invite.status='PENDING' and v_invite.expires_at > now()
    and v_invite.request_key <> p_key then
    raise sqlstate 'PT409' using message='INVITATION_PENDING';
  end if;
  insert into unitera_private.staff_invitations(event_id,email,role,invited_by,expires_at,request_key)
    values(p_event_id,v_email,p_role,auth.uid(),now()+interval '48 hours',p_key)
    on conflict(event_id,email,role) do update set
      status='PENDING', invited_by=excluded.invited_by, expires_at=excluded.expires_at,
      accepted_by=null, request_key=excluded.request_key
    returning * into v_invite;
  insert into unitera_private.audit_log(event_id,actor_id,action,object_id)
    values(p_event_id,auth.uid(),'STAFF_INVITE_REQUESTED',v_invite.id);
  return jsonb_build_object('id',v_invite.id,'send',true);
end
$$;

create function unitera_private.finish_staff_invite(p_event_id uuid,p_invite_id uuid,p_key uuid,p_sent boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not unitera_private.can_manage(p_event_id) then raise sqlstate '42501' using message='FORBIDDEN'; end if;
  update unitera_private.staff_invitations set status=case when p_sent then 'SENT' else 'FAILED' end
    where event_id=p_event_id and id=p_invite_id and request_key=p_key and invited_by=auth.uid() and status='PENDING';
  if not found then return false; end if;
  insert into unitera_private.audit_log(event_id,actor_id,action,object_id)
    values(p_event_id,auth.uid(),case when p_sent then 'STAFF_INVITE_SENT' else 'STAFF_INVITE_FAILED' end,p_invite_id);
  return true;
end
$$;

create function unitera_private.accept_staff_invites() returns integer
language plpgsql security definer set search_path = '' as $$
declare
  v_email text := lower(unitera_private.verified_email());
  v_actor uuid := auth.uid();
  v_invite unitera_private.staff_invitations%rowtype;
  v_count integer := 0;
begin
  if v_email is null then raise sqlstate '42501' using message='FORBIDDEN'; end if;
  insert into unitera_private.profiles(user_id) values(v_actor) on conflict do nothing;
  for v_invite in select i.* from unitera_private.staff_invitations i
    join unitera_private.events e on e.id=i.event_id
    where i.email=v_email and i.status='SENT' and i.expires_at>now()
      and e.status in ('DRAFT','PUBLISHED','ONGOING')
    order by i.event_id,i.id for update of i
  loop
    insert into unitera_private.event_roles(event_id,user_id,role) values(v_invite.event_id,v_actor,v_invite.role)
      on conflict(event_id,user_id,role) do update set active=true;
    update unitera_private.staff_invitations set status='ACCEPTED',accepted_by=v_actor where id=v_invite.id;
    insert into unitera_private.audit_log(event_id,actor_id,action,object_id)
      values(v_invite.event_id,v_actor,'STAFF_INVITE_ACCEPTED',v_invite.id);
    v_count := v_count + 1;
  end loop;
  return v_count;
end
$$;

create function unitera_private.list_staff(p_event_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not unitera_private.can_manage(p_event_id) then raise sqlstate '42501' using message='FORBIDDEN'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id',id,'email',email,'role',role,'status',status)
    order by email,role) from unitera_private.staff_invitations where event_id=p_event_id), '[]'::jsonb);
end
$$;

create function unitera_private.revoke_staff_invite(p_event_id uuid,p_invite_id uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_invite unitera_private.staff_invitations%rowtype;
begin
  if not unitera_private.can_manage(p_event_id) then raise sqlstate '42501' using message='FORBIDDEN'; end if;
  update unitera_private.staff_invitations set status='REVOKED'
    where id=p_invite_id and event_id=p_event_id and status <> 'REVOKED' returning * into v_invite;
  if not found then return false; end if;
  if v_invite.accepted_by is not null then
    update unitera_private.event_roles set active=false where user_id=v_invite.accepted_by
      and event_id=p_event_id and role=v_invite.role;
  end if;
  insert into unitera_private.audit_log(event_id,actor_id,action,object_id)
    values(p_event_id,auth.uid(),'STAFF_ACCESS_REVOKED',p_invite_id);
  return true;
end
$$;

create function api.begin_staff_invite(p_event_id uuid,p_email text,p_role text,p_key uuid) returns jsonb language sql
set search_path = '' begin atomic select unitera_private.begin_staff_invite(p_event_id,p_email,p_role,p_key); end;
create function api.finish_staff_invite(p_event_id uuid,p_invite_id uuid,p_key uuid,p_sent boolean) returns boolean language sql
set search_path = '' begin atomic select unitera_private.finish_staff_invite(p_event_id,p_invite_id,p_key,p_sent); end;
create function api.accept_staff_invites() returns integer language sql
set search_path = '' begin atomic select unitera_private.accept_staff_invites(); end;
create function api.list_staff(p_event_id uuid) returns jsonb language sql stable
set search_path = '' begin atomic select unitera_private.list_staff(p_event_id); end;
create function api.revoke_staff_invite(p_event_id uuid,p_invite_id uuid) returns boolean language sql
set search_path = '' begin atomic select unitera_private.revoke_staff_invite(p_event_id,p_invite_id); end;

grant create on schema unitera_private to unitera_executor;
alter function unitera_private.begin_staff_invite(uuid,text,text,uuid) owner to unitera_executor;
alter function unitera_private.finish_staff_invite(uuid,uuid,uuid,boolean) owner to unitera_executor;
alter function unitera_private.accept_staff_invites() owner to unitera_executor;
alter function unitera_private.list_staff(uuid) owner to unitera_executor;
alter function unitera_private.revoke_staff_invite(uuid,uuid) owner to unitera_executor;
revoke create on schema unitera_private from unitera_executor;

grant execute on function
  api.begin_staff_invite(uuid,text,text,uuid),unitera_private.begin_staff_invite(uuid,text,text,uuid),
  api.finish_staff_invite(uuid,uuid,uuid,boolean),unitera_private.finish_staff_invite(uuid,uuid,uuid,boolean),
  api.accept_staff_invites(),unitera_private.accept_staff_invites(),
  api.list_staff(uuid),unitera_private.list_staff(uuid),
  api.revoke_staff_invite(uuid,uuid),unitera_private.revoke_staff_invite(uuid,uuid)
to authenticated;
