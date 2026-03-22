-- Debriefer: events + connections for Bay Area event intelligence
-- Run in Supabase SQL Editor or via CLI after creating a project.

create extension if not exists "pgcrypto";

-- Events you attend
create table public.events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  event_date date not null default ((now() at time zone 'utc')::date),
  started_at timestamptz,
  ended_at timestamptz,
  location_label text,
  area text not null default 'other'
    check (area in ('sf', 'south_bay', 'east_bay', 'peninsula', 'north_bay', 'other')),
  event_types text[] not null default '{}',
  organizer text,
  event_url text,
  vibe_rating smallint
    check (vibe_rating is null or (vibe_rating >= 1 and vibe_rating <= 5)),
  raw_capture text,
  learnings text,
  ideas_domains text,
  project_hooks text,
  follow_ups text,
  links jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index events_user_event_date on public.events (user_id, event_date desc);
create index events_user_created on public.events (user_id, created_at desc);

-- People you meet (reusable across events)
create table public.connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  full_name text not null,
  company text,
  role_title text,
  email text,
  linkedin text,
  x_handle text,
  website text,
  global_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index connections_user_name on public.connections (user_id, full_name);

-- Link people to a specific event + context
create table public.event_connections (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  connection_id uuid not null references public.connections (id) on delete cascade,
  conversation_notes text,
  follow_up text,
  priority text not null default 'medium'
    check (priority in ('low', 'medium', 'high')),
  unique (event_id, connection_id)
);

create index event_connections_event on public.event_connections (event_id);
create index event_connections_connection on public.event_connections (connection_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger events_set_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();

create trigger connections_set_updated_at
  before update on public.connections
  for each row execute function public.set_updated_at();

alter table public.events enable row level security;
alter table public.connections enable row level security;
alter table public.event_connections enable row level security;

create policy "events_is_owner"
  on public.events for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "connections_is_owner"
  on public.connections for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "event_connections_select"
  on public.event_connections for select
  using (
    exists (
      select 1 from public.events e
      where e.id = event_id and e.user_id = auth.uid()
    )
  );

create policy "event_connections_insert"
  on public.event_connections for insert
  with check (
    exists (
      select 1 from public.events e
      where e.id = event_id and e.user_id = auth.uid()
    )
    and exists (
      select 1 from public.connections c
      where c.id = connection_id and c.user_id = auth.uid()
    )
  );

create policy "event_connections_update"
  on public.event_connections for update
  using (
    exists (
      select 1 from public.events e
      where e.id = event_id and e.user_id = auth.uid()
    )
  );

create policy "event_connections_delete"
  on public.event_connections for delete
  using (
    exists (
      select 1 from public.events e
      where e.id = event_id and e.user_id = auth.uid()
    )
  );
