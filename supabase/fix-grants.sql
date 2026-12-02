-- Fix: allow the public/publishable API key to read invitations.
-- Run this in the Supabase SQL Editor.

grant usage on schema public to anon, authenticated;
grant select on table public.invitations to anon, authenticated;

alter table public.invitations enable row level security;

drop policy if exists "Public read invitations" on public.invitations;
create policy "Public read invitations"
  on public.invitations
  for select
  to anon, authenticated, public
  using (true);
