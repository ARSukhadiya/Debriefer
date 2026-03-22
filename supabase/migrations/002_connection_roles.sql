-- Role categories + phone for the connections rolodex.
-- Run in Supabase SQL Editor after 001_initial.sql.

alter table public.connections
  add column if not exists role_tags text[] not null default '{}',
  add column if not exists phone text;

comment on column public.connections.role_tags is 'e.g. founder, developer, vc — filter chips in UI';
comment on column public.connections.role_title is 'Free-text title, e.g. Partner @ Fund IV';

create index if not exists connections_role_tags_gin on public.connections using gin (role_tags);
