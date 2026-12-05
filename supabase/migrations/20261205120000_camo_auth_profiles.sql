begin;

alter table public.users
  add column if not exists username text;

create unique index if not exists users_username_lower_unique
  on public.users (lower(username))
  where username is not null;

alter table public.users enable row level security;
grant select on table public.users to authenticated;

drop policy if exists users_read_own_profile on public.users;
create policy users_read_own_profile
  on public.users
  for select
  to authenticated
  using ((select auth.uid()) = id);

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to supabase_auth_admin;
grant usage on schema public to supabase_auth_admin;

create or replace function private.camo_handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_tenant_id uuid;
  new_full_name text;
  new_username text;
begin
  new_full_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Teammate'
  );
  new_username := nullif(lower(trim(new.raw_user_meta_data ->> 'username')), '');

  insert into public.tenants (organization_name)
  values (
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'organization_name'), ''),
      new_full_name || '''s workspace'
    )
  )
  returning id into new_tenant_id;

  insert into public.users (id, tenant_id, full_name, email, username)
  values (new.id, new_tenant_id, new_full_name, new.email, new_username)
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function private.camo_handle_new_auth_user() from public, anon, authenticated;
grant execute on function private.camo_handle_new_auth_user() to supabase_auth_admin;

drop trigger if exists camo_handle_new_auth_user on auth.users;
create trigger camo_handle_new_auth_user
  after insert on auth.users
  for each row execute function private.camo_handle_new_auth_user();

commit;
