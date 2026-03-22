"use server";

import { CONNECTION_ROLE_OPTIONS } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import { parsePeopleLines } from "@/lib/parse";
import type { ConnectionRow } from "@/lib/types";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

const allowedRoleTags: Set<string> = new Set(CONNECTION_ROLE_OPTIONS.map((o) => o.value));

function normalizeRoleTags(formData: FormData): string[] {
  return [
    ...new Set(formData.getAll("role_tags").map(String).filter((t) => allowedRoleTags.has(t))),
  ];
}

function trimField(v: FormDataEntryValue | null): string | null {
  const s = String(v ?? "").trim();
  return s || null;
}

function coerceConnection(row: Record<string, unknown>): ConnectionRow {
  const r = row as unknown as ConnectionRow;
  return {
    ...r,
    role_tags: Array.isArray(row.role_tags) ? (row.role_tags as string[]) : [],
    phone: (row.phone as string | null) ?? null,
  };
}

export type EventConnectionView = {
  id: string;
  conversation_notes: string | null;
  follow_up: string | null;
  priority: string;
  connections: {
    id: string;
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
  } | null;
};

export async function listConnectionsForEvent(eventId: string): Promise<EventConnectionView[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: links, error: linkErr } = await supabase
    .from("event_connections")
    .select("id, conversation_notes, follow_up, priority, connection_id")
    .eq("event_id", eventId);

  if (linkErr || !links?.length) return [];

  const ids = [...new Set(links.map((l) => l.connection_id))];
  const { data: people, error: pErr } = await supabase
    .from("connections")
    .select(
      "id, full_name, company, role_title, role_tags, phone, email, linkedin, x_handle, website, global_notes"
    )
    .in("id", ids)
    .eq("user_id", user.id);

  if (pErr || !people) return [];

  const byId = new Map(people.map((p) => [p.id, coerceConnection(p as Record<string, unknown>)]));
  return links.map((row) => {
    const c = byId.get(row.connection_id);
    return {
      id: row.id,
      conversation_notes: row.conversation_notes,
      follow_up: row.follow_up,
      priority: row.priority,
      connections: c
        ? {
            id: c.id,
            full_name: c.full_name,
            company: c.company,
            role_title: c.role_title,
            role_tags: c.role_tags,
            phone: c.phone,
            email: c.email,
            linkedin: c.linkedin,
            x_handle: c.x_handle,
            website: c.website,
            global_notes: c.global_notes,
          }
        : null,
    };
  });
}

export async function listAllConnections(): Promise<ConnectionRow[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("connections")
    .select("*")
    .eq("user_id", user.id);

  if (error || !data) return [];

  const rows = data.map((row) => coerceConnection(row as Record<string, unknown>));
  const ids = rows.map((r) => r.id);
  const lastEventByConn = new Map<string, string>();

  if (ids.length > 0) {
    const { data: ecRows } = await supabase
      .from("event_connections")
      .select("connection_id, events ( event_date, user_id )")
      .in("connection_id", ids);

    for (const row of ecRows ?? []) {
      const raw = row.events;
      const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
      for (const item of list) {
        const ev = item as { event_date?: string; user_id?: string } | null;
        if (!ev?.event_date || ev.user_id !== user.id) continue;
        const prev = lastEventByConn.get(row.connection_id);
        if (!prev || ev.event_date > prev) {
          lastEventByConn.set(row.connection_id, ev.event_date);
        }
      }
    }
  }

  return rows.map((r) => ({
    ...r,
    last_event_date: lastEventByConn.get(r.id) ?? null,
  }));
}

export async function getConnection(id: string): Promise<ConnectionRow | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("connections")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !data) return null;
  return coerceConnection(data as Record<string, unknown>);
}

export async function createConnection(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in" };

  const full_name = String(formData.get("full_name") ?? "").trim();
  if (!full_name) return { error: "Name is required" };

  const insert = {
    user_id: user.id,
    full_name,
    company: trimField(formData.get("company")),
    role_title: trimField(formData.get("role_title")),
    phone: trimField(formData.get("phone")),
    email: trimField(formData.get("email")),
    linkedin: trimField(formData.get("linkedin")),
    x_handle: trimField(formData.get("x_handle")),
    website: trimField(formData.get("website")),
    global_notes: trimField(formData.get("global_notes")),
    role_tags: normalizeRoleTags(formData),
  };

  const { data, error } = await supabase.from("connections").insert(insert).select("id").single();

  if (error || !data) return { error: error?.message ?? "Could not create" };

  revalidatePath("/connections");
  revalidatePath("/");
  redirect(`/connections/${data.id}`);
}

export async function updateConnection(connectionId: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in" };

  const full_name = String(formData.get("full_name") ?? "").trim();
  if (!full_name) return { error: "Name is required" };

  const patch = {
    full_name,
    company: trimField(formData.get("company")),
    role_title: trimField(formData.get("role_title")),
    phone: trimField(formData.get("phone")),
    email: trimField(formData.get("email")),
    linkedin: trimField(formData.get("linkedin")),
    x_handle: trimField(formData.get("x_handle")),
    website: trimField(formData.get("website")),
    global_notes: trimField(formData.get("global_notes")),
    role_tags: normalizeRoleTags(formData),
  };

  const { error } = await supabase
    .from("connections")
    .update(patch)
    .eq("id", connectionId)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/connections");
  revalidatePath(`/connections/${connectionId}`);
  revalidatePath("/");
  redirect("/connections");
}

export async function deleteConnection(connectionId: string): Promise<{ error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in" };

  const { error } = await supabase
    .from("connections")
    .delete()
    .eq("id", connectionId)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/connections");
  revalidatePath(`/connections/${connectionId}`);
  revalidatePath("/");
  revalidatePath("/events", "layout");
  return {};
}

export async function addPeopleToEvent(eventId: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in" };

  const { data: ev } = await supabase
    .from("events")
    .select("id")
    .eq("id", eventId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!ev) return { error: "Event not found" };

  const people = parsePeopleLines(String(formData.get("people") ?? ""));
  if (people.length === 0) return { error: "Add at least one line: Name | company | note" };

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
      event_id: eventId,
      connection_id: conn.id,
      conversation_notes: p.notes ?? null,
      priority: "medium",
    });
  }

  revalidatePath(`/events/${eventId}`);
  revalidatePath("/");
  revalidatePath("/connections");
  return { ok: true };
}

/** For `<form action={…}>` — React 19 expects `void`. */
export async function addPeopleToEventFormAction(
  eventId: string,
  formData: FormData
): Promise<void> {
  await addPeopleToEvent(eventId, formData);
}
