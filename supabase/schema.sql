-- Run this in the Supabase SQL editor.
-- Public read-only access so the Vercel APIs can load an invite by key.

create table if not exists public.invitations (
  key text primary key,
  groom_name text not null,
  groom_parents text not null default '',
  bride_name text not null,
  bride_parents text not null default '',
  memorial text not null default '',
  invitation_line text not null default '',
  tagline text not null default '',
  from_name text not null default '',
  present_note text not null default '',
  family_message text not null default '',
  countdown_to text not null,
  countdown_label text not null default 'Counting down to the Reception',
  music_file text not null default '',
  music_soft_song boolean not null default true,
  music_youtube text not null default '',
  events jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

grant usage on schema public to anon, authenticated;
grant select on table public.invitations to anon, authenticated;

alter table public.invitations enable row level security;

drop policy if exists "Public read invitations" on public.invitations;
create policy "Public read invitations"
  on public.invitations
  for select
  to anon, authenticated, public
  using (true);

-- Seed: Faizan & Ayesha
insert into public.invitations (
  key,
  groom_name, groom_parents,
  bride_name, bride_parents,
  memorial, invitation_line, tagline, from_name, present_note, family_message,
  countdown_to, countdown_label,
  music_file, music_soft_song, music_youtube,
  events
) values (
  'faizan-ayesha',
  'Faizan',
  'S/o Mrs. Gulnar Rauf Shaikh and Mr. Rauf Hussain Shaikh',
  'Ayesha',
  'D/o Mrs. Juveriya Ilyas Khan and Mr. Ilyas Samad Khan',
  'Mrs. Gulnar Rauf Shaikh and Mr. Rauf Hussain Shaikh',
  'We kindly request the honour of your presence at the Wedding Ceremony of their beloved son',
  'Celebrating Love and Happiness',
  'Rauf Hussain Shaikh',
  'Your presence is the only present desired.',
  'With love & duas, from Rauf Hussain Shaikh',
  '2026-12-28T19:30:00+05:30',
  'Counting down to the Reception',
  '',
  true,
  '',
  '[
    {
      "id": "nikah",
      "name": "Nikah",
      "art": "mosque",
      "day": "Saturday",
      "date": "26th December 2026",
      "hijri": "17th Rajab 1448 Hijri",
      "time": "After Namaz-e-Maghrib",
      "venue": "Kausar Baugh Masjid",
      "address": "Kausar Baugh, Kondhwa, Pune 411048",
      "lat": 18.47299,
      "lng": 73.89273,
      "placeId": "ChIJPVIcGGPqwjsRrKNTG7yD_PE",
      "dress": "",
      "colour": "",
      "colourHex": "",
      "start": "2026-12-26T18:15:00+05:30",
      "end": "2026-12-26T20:15:00+05:30"
    },
    {
      "id": "reception",
      "name": "Reception",
      "art": "reception",
      "day": "Monday",
      "date": "28th December 2026",
      "hijri": "19th Rajab 1448 Hijri",
      "time": "Dinner at 7:30 PM onwards",
      "venue": "Jehangir Baugh Lawns",
      "address": "Opp. Kaka Halwai, Fatima Nagar, Wanowrie, Pune 411013",
      "lat": 18.505472,
      "lng": 73.900939,
      "placeId": "ChIJB2QPH8bBwjsR23Iw5hxl8zs",
      "dress": "",
      "colour": "",
      "colourHex": "",
      "start": "2026-12-28T19:30:00+05:30",
      "end": "2026-12-28T23:00:00+05:30"
    }
  ]'::jsonb
)
on conflict (key) do update set
  groom_name = excluded.groom_name,
  groom_parents = excluded.groom_parents,
  bride_name = excluded.bride_name,
  bride_parents = excluded.bride_parents,
  memorial = excluded.memorial,
  invitation_line = excluded.invitation_line,
  tagline = excluded.tagline,
  from_name = excluded.from_name,
  present_note = excluded.present_note,
  family_message = excluded.family_message,
  countdown_to = excluded.countdown_to,
  countdown_label = excluded.countdown_label,
  music_file = excluded.music_file,
  music_soft_song = excluded.music_soft_song,
  music_youtube = excluded.music_youtube,
  events = excluded.events;
