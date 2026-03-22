import { addPeopleToEventFormAction, listConnectionsForEvent } from "@/app/actions/connections";
import { getEvent, updateEventFormAction } from "@/app/actions/events";
import { AREAS, EVENT_TYPE_OPTIONS, connectionRoleLabel } from "@/lib/constants";
import { roleTagClass } from "@/lib/connection-role-styles";
import { areaLabel, eventTypeLabels, formatDate } from "@/lib/format";
import type { Metadata } from "next";
import { LoadingLink } from "@/components/LoadingLink";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const e = await getEvent(id);
  return { title: e ? `${e.title} · Debriefer` : "Debriefer" };
}

function linksToText(links: unknown): string {
  if (!Array.isArray(links)) return "";
  return links
    .map((item) => {
      if (item && typeof item === "object" && "url" in item) {
        const u = String((item as { url: string }).url);
        const l =
          "label" in item && (item as { label?: string }).label
            ? String((item as { label: string }).label)
            : u;
        return l === u ? u : `${l} | ${u}`;
      }
      return "";
    })
    .filter(Boolean)
    .join("\n");
}

export default async function EventDetailPage({ params }: Props) {
  const { id } = await params;
  const event = await getEvent(id);
  if (!event) notFound();

  const connections = await listConnectionsForEvent(id);
  const boundUpdate = updateEventFormAction.bind(null, id);
  const boundAddPeople = addPeopleToEventFormAction.bind(null, id);

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-10">
      <div className="mb-8">
        <LoadingLink
          href="/"
          className="text-sm text-[var(--muted)] underline-offset-2 hover:text-[var(--ink)] hover:underline"
        >
          ← Dashboard
        </LoadingLink>
        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4">
          <h1 className="font-display text-3xl text-[var(--ink)] sm:text-4xl">{event.title}</h1>
          <p className="text-sm text-[var(--muted)]">{formatDate(event.event_date)}</p>
        </div>
        <p className="mt-1 text-sm text-[var(--muted)]">{areaLabel(event.area)}</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {eventTypeLabels(event.event_types ?? []).map((t) => (
            <li
              key={t}
              className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 text-xs text-[var(--muted)]"
            >
              {t}
            </li>
          ))}
        </ul>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
        <div className="space-y-10">
          <form action={boundUpdate} className="space-y-8">
            <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
                Details
              </h2>
              <label className="block space-y-1.5">
                <span className="text-sm text-[var(--muted)]">Title</span>
                <input
                  name="title"
                  required
                  defaultValue={event.title}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-[var(--ink)] outline-none ring-[var(--accent)] focus:ring-2"
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="text-sm text-[var(--muted)]">Date</span>
                  <input
                    name="event_date"
                    type="date"
                    defaultValue={event.event_date}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-[var(--ink)] outline-none ring-[var(--accent)] focus:ring-2"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-sm text-[var(--muted)]">Area</span>
                  <select
                    name="area"
                    defaultValue={event.area}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-[var(--ink)] outline-none ring-[var(--accent)] focus:ring-2"
                  >
                    {AREAS.map((a) => (
                      <option key={a.value} value={a.value}>
                        {a.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="block space-y-1.5">
                <span className="text-sm text-[var(--muted)]">Venue</span>
                <input
                  name="location_label"
                  defaultValue={event.location_label ?? ""}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-[var(--ink)] outline-none ring-[var(--accent)] focus:ring-2"
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="text-sm text-[var(--muted)]">Organizer</span>
                  <input
                    name="organizer"
                    defaultValue={event.organizer ?? ""}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-[var(--ink)] outline-none ring-[var(--accent)] focus:ring-2"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-sm text-[var(--muted)]">Event URL</span>
                  <input
                    name="event_url"
                    type="url"
                    defaultValue={event.event_url ?? ""}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-[var(--ink)] outline-none ring-[var(--accent)] focus:ring-2"
                  />
                </label>
              </div>
              <fieldset className="space-y-2">
                <legend className="text-sm text-[var(--muted)]">Types</legend>
                <div className="flex flex-wrap gap-2">
                  {EVENT_TYPE_OPTIONS.map((t) => {
                    const checked = (event.event_types ?? []).includes(t.value);
                    return (
                      <label
                        key={t.value}
                        className="flex cursor-pointer items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-sm has-[:checked]:border-[var(--accent)] has-[:checked]:text-[var(--accent)]"
                      >
                        <input
                          type="checkbox"
                          name="event_types"
                          value={t.value}
                          defaultChecked={checked}
                          className="sr-only"
                        />
                        {t.label}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              <label className="block space-y-1.5">
                <span className="text-sm text-[var(--muted)]">Energy</span>
                <select
                  name="vibe_rating"
                  defaultValue={event.vibe_rating != null ? String(event.vibe_rating) : ""}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-[var(--ink)] outline-none ring-[var(--accent)] focus:ring-2"
                >
                  <option value="">—</option>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
            </section>

            <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
                Notes
              </h2>
              <label className="block space-y-1.5">
                <span className="text-sm text-[var(--muted)]">Live dump</span>
                <textarea
                  name="raw_capture"
                  rows={6}
                  defaultValue={event.raw_capture ?? ""}
                  className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-[var(--ink)] outline-none ring-[var(--accent)] focus:ring-2"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-sm text-[var(--muted)]">Learnings</span>
                <textarea
                  name="learnings"
                  rows={4}
                  defaultValue={event.learnings ?? ""}
                  className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-[var(--ink)] outline-none ring-[var(--accent)] focus:ring-2"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-sm text-[var(--muted)]">Ideas & domains</span>
                <textarea
                  name="ideas_domains"
                  rows={3}
                  defaultValue={event.ideas_domains ?? ""}
                  className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-[var(--ink)] outline-none ring-[var(--accent)] focus:ring-2"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-sm text-[var(--muted)]">Project hooks</span>
                <textarea
                  name="project_hooks"
                  rows={3}
                  defaultValue={event.project_hooks ?? ""}
                  className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-[var(--ink)] outline-none ring-[var(--accent)] focus:ring-2"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-sm text-[var(--muted)]">Follow-ups</span>
                <textarea
                  name="follow_ups"
                  rows={3}
                  defaultValue={event.follow_ups ?? ""}
                  className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-[var(--ink)] outline-none ring-[var(--accent)] focus:ring-2"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-sm text-[var(--muted)]">Links</span>
                <textarea
                  name="links"
                  rows={3}
                  defaultValue={linksToText(event.links)}
                  className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 font-mono text-sm text-[var(--ink)] outline-none ring-[var(--accent)] focus:ring-2"
                />
              </label>
            </section>

            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[var(--accent-ink)] transition hover:brightness-110"
              >
                Save changes
              </button>
            </div>
          </form>
        </div>

        <aside className="space-y-6">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="font-display text-lg text-[var(--ink)]">People</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Same line format as capture: Name | company | note
            </p>
            <form action={boundAddPeople} className="mt-4 space-y-3">
              <textarea
                name="people"
                rows={4}
                className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-mono text-xs text-[var(--ink)] outline-none ring-[var(--accent)] focus:ring-2"
                placeholder="Add more rows…"
              />
              <button
                type="submit"
                className="w-full rounded-xl border border-[var(--border)] py-2.5 text-sm font-medium text-[var(--ink)] transition hover:border-[var(--accent)]/50"
              >
                Add to this event
              </button>
            </form>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
              People (this night)
            </h3>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Open someone in the{" "}
              <LoadingLink href="/connections" className="text-[var(--accent)] hover:underline">
                Rolodex
              </LoadingLink>{" "}
              to add role tags, phone, and full contact details.
            </p>
            <ul className="mt-4 space-y-4">
              {connections.length === 0 ? (
                <li className="text-sm text-[var(--muted)]">Nobody added yet.</li>
              ) : (
                connections.map((row) => {
                  const c = row.connections;
                  if (!c) return null;
                  return (
                    <li
                      key={row.id}
                      className="border-b border-[var(--border)] pb-4 last:border-0 last:pb-0"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <p className="font-medium text-[var(--ink)]">{c.full_name}</p>
                        <LoadingLink
                          href={`/connections/${c.id}`}
                          className="shrink-0 text-xs font-medium text-[var(--accent)] hover:underline"
                        >
                          Profile →
                        </LoadingLink>
                      </div>
                      {(c.company || c.role_title) && (
                        <p className="text-sm text-[var(--muted)]">
                          {[c.role_title, c.company].filter(Boolean).join(" · ")}
                        </p>
                      )}
                      {(c.role_tags?.length ?? 0) > 0 && (
                        <ul className="mt-2 flex flex-wrap gap-1">
                          {c.role_tags!.map((t) => (
                            <li
                              key={t}
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${roleTagClass(t)}`}
                            >
                              {connectionRoleLabel(t)}
                            </li>
                          ))}
                        </ul>
                      )}
                      {row.conversation_notes && (
                        <p className="mt-2 text-sm leading-relaxed text-[var(--ink)]/85">
                          {row.conversation_notes}
                        </p>
                      )}
                      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[var(--accent)]">
                        {c.email && (
                          <a href={`mailto:${c.email}`} className="hover:underline">
                            email
                          </a>
                        )}
                        {c.phone && (
                          <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="hover:underline">
                            phone
                          </a>
                        )}
                        {c.linkedin && (
                          <a
                            href={c.linkedin.startsWith("http") ? c.linkedin : `https://${c.linkedin}`}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:underline"
                          >
                            LinkedIn
                          </a>
                        )}
                        {c.website && (
                          <a
                            href={c.website.startsWith("http") ? c.website : `https://${c.website}`}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:underline"
                          >
                            site
                          </a>
                        )}
                      </div>
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        </aside>
      </div>
    </main>
  );
}
