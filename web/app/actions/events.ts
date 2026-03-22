"use server";

import { EVENT_TYPE_OPTIONS } from "@/lib/constants";
import { parseLinkLines, parsePeopleLines } from "@/lib/parse";
import { createClient } from "@/lib/supabase/server";
import type { EventRow } from "@/lib/types";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

const allowedTypes: Set<string> = new Set(EVENT_TYPE_OPTIONS.map((o) => o.value));

function normalizeTypes(values: string[]): string[] {
  return [...new Set(values.filter((v) => allowedTypes.has(v)))];
}

export async function createEventFromCapture(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in" };

  const title = String(formData.get("title") ?? "").trim();
  if (!title) return { error: "Title is required" };

  const event_date = String(formData.get("event_date") ?? "").trim();
  const area = String(formData.get("area") ?? "other").trim();
  const location_label = String(formData.get("location_label") ?? "").trim() || null;
  const organizer = String(formData.get("organizer") ?? "").trim() || null;
  const event_url = String(formData.get("event_url") ?? "").trim() || null;
  const raw_capture = String(formData.get("raw_capture") ?? "").trim() || null;
  const learnings = String(formData.get("learnings") ?? "").trim() || null;
  const ideas_domains = String(formData.get("ideas_domains") ?? "").trim() || null;
  const project_hooks = String(formData.get("project_hooks") ?? "").trim() || null;
  const follow_ups = String(formData.get("follow_ups") ?? "").trim() || null;
  const vibeRaw = String(formData.get("vibe_rating") ?? "").trim();
  const vibe_rating = vibeRaw ? Number(vibeRaw) : null;
  const types = normalizeTypes(formData.getAll("event_types").map(String));
  const links = parseLinkLines(String(formData.get("links") ?? ""));
  const peopleBlock = String(formData.get("people") ?? "");

  const insert = {
    user_id: user.id,
    title,
    event_date: event_date || new Date().toISOString().slice(0, 10),
    area: ["sf", "south_bay", "east_bay", "peninsula", "north_bay", "other"].includes(area)
      ? area
      : "other",
    location_label,
    organizer,
    event_url,
    event_types: types,
    vibe_rating:
      vibe_rating !== null && !Number.isNaN(vibe_rating) && vibe_rating >= 1 && vibe_rating <= 5
        ? vibe_rating
        : null,
    raw_capture,
    learnings,
    ideas_domains,
    project_hooks,
    follow_ups,
    links,
  };

  const { data: event, error: evErr } = await supabase
    .from("events")
    .insert(insert)
    .select("id")
    .single();

  if (evErr || !event) {
    return { error: evErr?.message ?? "Could not save event" };
  }

  const people = parsePeopleLines(peopleBlock);
  for (const p of people) {
    const { data: conn, error: cErr } = await supabase
      .from("connections")
      .insert({
        user_id: user.id,
        full_name: p.name,
        company: p.company ?? null,
        global_notes: p.notes ?? null,
        role_tags: [],
      })
      .select("id")
      .single();

    if (cErr || !conn) continue;

    await supabase.from("event_connections").insert({
      event_id: event.id,
      connection_id: conn.id,
      conversation_notes: p.notes ?? null,
      priority: "medium",
    });
  }

  revalidatePath("/");
  revalidatePath("/connections");
  redirect(`/events/${event.id}`);
}

export async function updateEvent(eventId: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in" };

  const title = String(formData.get("title") ?? "").trim();
  if (!title) return { error: "Title is required" };

  const event_date = String(formData.get("event_date") ?? "").trim();
  const area = String(formData.get("area") ?? "other").trim();
  const location_label = String(formData.get("location_label") ?? "").trim() || null;
  const organizer = String(formData.get("organizer") ?? "").trim() || null;
  const event_url = String(formData.get("event_url") ?? "").trim() || null;
  const raw_capture = String(formData.get("raw_capture") ?? "").trim() || null;
  const learnings = String(formData.get("learnings") ?? "").trim() || null;
  const ideas_domains = String(formData.get("ideas_domains") ?? "").trim() || null;
  const project_hooks = String(formData.get("project_hooks") ?? "").trim() || null;
  const follow_ups = String(formData.get("follow_ups") ?? "").trim() || null;
  const vibeRaw = String(formData.get("vibe_rating") ?? "").trim();
  const vibe_rating = vibeRaw ? Number(vibeRaw) : null;
  const types = normalizeTypes(formData.getAll("event_types").map(String));
  const links = parseLinkLines(String(formData.get("links") ?? ""));

  const patch = {
    title,
    event_date: event_date || new Date().toISOString().slice(0, 10),
    area: ["sf", "south_bay", "east_bay", "peninsula", "north_bay", "other"].includes(area)
      ? area
      : "other",
    location_label,
    organizer,
    event_url,
    event_types: types,
    vibe_rating:
      vibe_rating !== null && !Number.isNaN(vibe_rating) && vibe_rating >= 1 && vibe_rating <= 5
        ? vibe_rating
        : null,
    raw_capture,
    learnings,
    ideas_domains,
    project_hooks,
    follow_ups,
    links,
  };

  const { error } = await supabase.from("events").update(patch).eq("id", eventId).eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/");
  revalidatePath(`/events/${eventId}`);
  return { ok: true };
}

/** For `<form action={…}>` — React 19 expects `void`. */
export async function updateEventFormAction(
  eventId: string,
  formData: FormData
): Promise<void> {
  await updateEvent(eventId, formData);
}

export async function listEvents(): Promise<EventRow[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("user_id", user.id)
    .order("event_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as EventRow[];
}

export async function getEvent(id: string): Promise<EventRow | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !data) return null;
  return data as EventRow;
}
