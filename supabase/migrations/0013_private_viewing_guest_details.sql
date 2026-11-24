-- Optional contact and appointment context, stored separately from staff notes.
alter table public.private_viewings
  add column if not exists guest_email text,
  add column if not exists guest_message text;
