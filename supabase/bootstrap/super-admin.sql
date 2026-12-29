\set ON_ERROR_STOP on
begin;

select set_config('unitera.bootstrap_email', :'admin_email', true) as unitera_bootstrap_email \gset

do $bootstrap$
declare v_user uuid;
begin
  lock table unitera_private.global_roles in exclusive mode;
  if exists(select 1 from unitera_private.global_roles) then
    raise exception 'Bootstrap hanya boleh dilakukan sebelum Super Admin pertama tersedia.';
  end if;
  select id into strict v_user from auth.users
    where lower(email)=lower(btrim(current_setting('unitera.bootstrap_email')))
      and email_confirmed_at is not null and (banned_until is null or banned_until <= now());
  insert into unitera_private.profiles(user_id) values(v_user) on conflict do nothing;
  if not exists(select 1 from unitera_private.profiles where user_id=v_user and active) then
    raise exception 'Akun bootstrap nonaktif.';
  end if;
  insert into unitera_private.global_roles(user_id,role) values(v_user,'SUPER_ADMIN');
  insert into unitera_private.audit_log(actor_id,action,object_id)
    values(v_user,'SUPER_ADMIN_BOOTSTRAPPED',v_user);
end
$bootstrap$;

commit;
