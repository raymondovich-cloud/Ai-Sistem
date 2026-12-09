-- Reserve a unique public login for each Auth user.
-- The table is not readable by browser roles; only the server-side sign-in function
-- uses the Supabase secret key to resolve a login to an Auth identity.

create table public.account_usernames (
  user_id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  created_at timestamptz not null default now(),
  constraint account_usernames_username_key unique (username),
  constraint account_usernames_username_format check (
    username ~ '^[a-z0-9][a-z0-9._-]{2,29}$'
  )
);

alter table public.account_usernames enable row level security;

revoke all on table public.account_usernames from public, anon, authenticated;
grant select on table public.account_usernames to service_role;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  normalized_username text;
begin
  if new.raw_user_meta_data ? 'username' then
    normalized_username := lower(btrim(new.raw_user_meta_data ->> 'username'));

    if normalized_username is null
       or normalized_username !~ '^[a-z0-9][a-z0-9._-]{2,29}$' then
      raise exception using
        errcode = '22023',
        message = 'invalid_username';
    end if;

    begin
      insert into public.account_usernames (user_id, username)
      values (new.id, normalized_username);
    exception
      when unique_violation then
        raise exception using
          errcode = '23505',
          message = 'username_taken';
    end;
  end if;

  return new;
end;
$$;

revoke all on function private.handle_new_auth_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created_username on auth.users;

create trigger on_auth_user_created_username
  after insert on auth.users
  for each row
  execute function private.handle_new_auth_user();
