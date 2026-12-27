-- v0.6: accounts. Keep name and mobile from sign-up on the profile row.
alter table public.profiles add column if not exists mobile text check (mobile is null or mobile ~ '^\+9665[0-9]{8}$');

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, mobile)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'name', ''), split_part(new.email, '@', 1)),
    nullif(new.raw_user_meta_data->>'mobile', '')
  );
  return new;
end $$;
