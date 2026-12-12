-- Gardening Assistant: profile preferences and self-service account deletion (UC7).
-- Safe to run more than once.

alter table public.profiles
  add column if not exists units text not null default 'imperial'
    check (units in ('imperial', 'metric')),
  add column if not exists care_reminders boolean not null default true,
  add column if not exists reminder_hour smallint not null default 8
    check (reminder_hour between 0 and 23),
  add column if not exists garden_types text[] not null default '{}'
    check (garden_types <@ array['indoor', 'balcony', 'backyard', 'community_plot', 'greenhouse']);

-- Deletes the signed-in user's auth account. Their profile, plants, schedules and care events
-- go with it through the on delete cascade foreign keys. The browser's anon key can't delete
-- from auth.users, so this runs as the function owner.
create or replace function public.delete_own_account()
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_own_account() from public, anon;
grant execute on function public.delete_own_account() to authenticated;
