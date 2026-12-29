create function unitera_private.audit_fifo_identity_skips() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into unitera_private.audit_log(event_id,actor_id,action,object_id)
  select old.event_id,unitera_private.actor_id(),'WAITLIST_SKIPPED_INACTIVE_IDENTITY',r.id
  from unitera_private.registrations r
  where r.event_id=old.event_id and r.status='WAITLISTED'
    and (r.waitlisted_at,r.id)<(old.waitlisted_at,old.id)
    and not unitera_private.is_active_registration_identity(r.user_id);
  return new;
end
$$;

create trigger audit_fifo_identity_skips after update of status on unitera_private.registrations
for each row when (old.status='WAITLISTED' and new.status='APPROVED')
execute function unitera_private.audit_fifo_identity_skips();

grant create on schema unitera_private to unitera_executor;
alter function unitera_private.audit_fifo_identity_skips() owner to unitera_executor;
revoke create on schema unitera_private from unitera_executor;
