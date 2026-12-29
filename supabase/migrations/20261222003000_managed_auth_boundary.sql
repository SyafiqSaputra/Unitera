-- The managed postgres role can read trusted Auth fields but cannot grant
-- USAGE on the vendor-owned auth schema to UNITERA's non-login executor.
-- Keep the identity bridge read-only and bind it to the current caller.
create function unitera_private.actor_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select auth.uid()
$$;

alter function unitera_private.verified_email() owner to postgres;
grant execute on function unitera_private.actor_id(),unitera_private.verified_email() to unitera_executor;
revoke select (id,email,email_confirmed_at,banned_until) on auth.users from unitera_executor;

do $gateway$
declare
  signature regprocedure;
  definition text;
begin
  foreach signature in array array[
    'unitera_private.can_manage(uuid)'::regprocedure,
    'unitera_private.account_context()'::regprocedure,
    'unitera_private.admin_events()'::regprocedure,
    'unitera_private.save_event(uuid,integer,jsonb)'::regprocedure,
    'unitera_private.transition_event(uuid,integer,text)'::regprocedure,
    'unitera_private.own_registration(uuid)'::regprocedure,
    'unitera_private.submit_registration(uuid,uuid,jsonb)'::regprocedure,
    'unitera_private.update_contact(uuid,integer,text,text)'::regprocedure,
    'unitera_private.begin_staff_invite(uuid,text,text,uuid)'::regprocedure,
    'unitera_private.finish_staff_invite(uuid,uuid,uuid,boolean)'::regprocedure,
    'unitera_private.accept_staff_invites()'::regprocedure,
    'unitera_private.list_staff(uuid)'::regprocedure,
    'unitera_private.revoke_staff_invite(uuid,uuid)'::regprocedure
  ] loop
    definition := pg_get_functiondef(signature);
    if position('auth.uid()' in definition) > 0 then
      execute replace(definition, 'auth.uid()', 'unitera_private.actor_id()');
    end if;
  end loop;
end
$gateway$;
