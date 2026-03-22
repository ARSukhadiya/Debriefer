export type EventRow = {
  id: string;
  user_id: string;
  title: string;
  event_date: string;
  started_at: string | null;
  ended_at: string | null;
  location_label: string | null;
  area: string;
  event_types: string[];
  organizer: string | null;
  event_url: string | null;
  vibe_rating: number | null;
  raw_capture: string | null;
  learnings: string | null;
  ideas_domains: string | null;
  project_hooks: string | null;
  follow_ups: string | null;
  links: { label: string; url: string }[];
  created_at: string;
  updated_at: string;
};

export type ConnectionRow = {
  id: string;
  user_id: string;
  full_name: string;
  company: string | null;
  role_title: string | null;
  role_tags: string[];
  phone: string | null;
  email: string | null;
  linkedin: string | null;
  x_handle: string | null;
  website: string | null;
  global_notes: string | null;
  created_at: string;
  updated_at: string;
  /** Latest event date (YYYY-MM-DD) among your events they’re linked to; set when listing. */
  last_event_date?: string | null;
};

export type EventConnectionRow = {
  id: string;
  event_id: string;
  connection_id: string;
  conversation_notes: string | null;
  follow_up: string | null;
  priority: string;
};
