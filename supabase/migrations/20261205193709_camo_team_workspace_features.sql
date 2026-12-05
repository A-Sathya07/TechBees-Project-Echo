begin;

alter table public.tenants
  add column if not exists team_code text;

alter table public.users
  add column if not exists role text not null default 'member';

update public.tenants
set team_code = upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))
where team_code is null;

create unique index if not exists tenants_team_code_unique
  on public.tenants (upper(team_code))
  where team_code is not null;

-- Existing single-user workspaces were created by the account trigger and
-- should retain their creator as the organization admin.
update public.users as member
set role = 'admin'
where member.tenant_id in (
  select tenant_id
  from public.users
  group by tenant_id
  having count(*) = 1
);

create table if not exists public.camo_workspace_preferences (
  user_id uuid primary key references public.users(id) on delete cascade,
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  layout jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.camo_tasks (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  description text not null default '',
  assignee_id uuid not null references public.users(id),
  due_at timestamptz,
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'done')),
  created_by uuid not null references public.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists camo_tasks_tenant_due_idx
  on public.camo_tasks (tenant_id, due_at);
create index if not exists camo_tasks_assignee_idx
  on public.camo_tasks (assignee_id, status);

create table if not exists public.camo_deadlines (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  description text not null default '',
  due_at timestamptz not null,
  created_by uuid not null references public.users(id),
  created_at timestamptz not null default now()
);

create index if not exists camo_deadlines_tenant_due_idx
  on public.camo_deadlines (tenant_id, due_at);

create table if not exists public.camo_notifications (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  actor_id uuid references public.users(id) on delete set null,
  title text not null check (char_length(title) between 1 and 200),
  detail text not null default '',
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists camo_notifications_inbox_idx
  on public.camo_notifications (user_id, created_at desc);

create table if not exists public.camo_conversations (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  type text not null check (type in ('direct', 'group')),
  title text,
  created_by uuid not null references public.users(id),
  created_at timestamptz not null default now()
);

create index if not exists camo_conversations_tenant_idx
  on public.camo_conversations (tenant_id, created_at desc);

create table if not exists public.camo_conversation_members (
  conversation_id uuid not null references public.camo_conversations(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

create index if not exists camo_conversation_members_user_idx
  on public.camo_conversation_members (user_id, conversation_id);

create table if not exists public.camo_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.camo_conversations(id) on delete cascade,
  sender_id uuid not null references public.users(id),
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);

create index if not exists camo_messages_conversation_idx
  on public.camo_messages (conversation_id, created_at desc);

alter table public.camo_workspace_preferences enable row level security;
alter table public.camo_tasks enable row level security;
alter table public.camo_deadlines enable row level security;
alter table public.camo_notifications enable row level security;
alter table public.camo_conversations enable row level security;
alter table public.camo_conversation_members enable row level security;
alter table public.camo_messages enable row level security;

revoke all on table
  public.camo_workspace_preferences,
  public.camo_tasks,
  public.camo_deadlines,
  public.camo_notifications,
  public.camo_conversations,
  public.camo_conversation_members,
  public.camo_messages
from anon, authenticated;

grant all on table
  public.camo_workspace_preferences,
  public.camo_tasks,
  public.camo_deadlines,
  public.camo_notifications,
  public.camo_conversations,
  public.camo_conversation_members,
  public.camo_messages
to service_role;

grant select, insert, update on public.tenants to service_role;
grant select, update on public.users to service_role;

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
  requested_team_code text;
  generated_team_code text;
  new_role text;
begin
  new_full_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Teammate'
  );
  new_username := nullif(lower(trim(new.raw_user_meta_data ->> 'username')), '');
  requested_team_code := nullif(upper(trim(new.raw_user_meta_data ->> 'team_code')), '');

  if requested_team_code is not null then
    select tenant.id
      into new_tenant_id
    from public.tenants as tenant
    where upper(tenant.team_code) = requested_team_code
    limit 1;

    if new_tenant_id is null then
      raise exception 'The organization team code is invalid.';
    end if;
    new_role := 'member';
  else
    loop
      generated_team_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
      exit when not exists (
        select 1 from public.tenants as tenant
        where upper(tenant.team_code) = generated_team_code
      );
    end loop;

    insert into public.tenants (organization_name, team_code)
    values (
      coalesce(
        nullif(trim(new.raw_user_meta_data ->> 'organization_name'), ''),
        new_full_name || '''s workspace'
      ),
      generated_team_code
    )
    returning id into new_tenant_id;
    new_role := 'admin';
  end if;

  insert into public.users (id, tenant_id, full_name, email, username, role)
  values (new.id, new_tenant_id, new_full_name, new.email, new_username, new_role)
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function private.camo_handle_new_auth_user() from public, anon, authenticated;
grant execute on function private.camo_handle_new_auth_user() to supabase_auth_admin;

commit;
