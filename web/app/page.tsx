import { listAllConnections } from "@/app/actions/connections";
import { listEvents } from "@/app/actions/events";
import { ConnectionsRosterClient } from "@/components/ConnectionsRosterClient";
import { LoadingLink } from "@/components/LoadingLink";
import { areaLabel, eventTypeLabels, formatDate } from "@/lib/format";
import type { EventRow } from "@/lib/types";

function EventCard({ e }: { e: EventRow }) {
  const types = eventTypeLabels(e.event_types ?? []);
  return (
    <LoadingLink
      href={`/events/${e.id}`}
      className="group block rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-[var(--accent)]/40 hover:bg-[var(--surface-2)]"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="font-display text-xl text-[var(--ink)] group-hover:text-[var(--accent)]">
          {e.title}
        </h2>
        <time className="shrink-0 text-sm text-[var(--muted)]">{formatDate(e.event_date)}</time>
      </div>
      <p className="mt-1 text-sm text-[var(--muted)]">{areaLabel(e.area)}</p>
      {e.location_label && (
        <p className="mt-2 text-sm text-[var(--ink)]/90">{e.location_label}</p>
      )}
      {types.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {types.map((t) => (
            <li
              key={t}
              className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5 text-xs text-[var(--muted)]"
            >
              {t}
            </li>
          ))}
        </ul>
      )}
      {e.raw_capture && (
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[var(--muted)]">
          {e.raw_capture}
        </p>
      )}
    </LoadingLink>
  );
}

export default async function DashboardPage() {
  const [events, connections] = await Promise.all([listEvents(), listAllConnections()]);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-5 py-10 lg:grid lg:grid-cols-[minmax(0,1fr)_min(100%,340px)] lg:items-start lg:gap-10">
      <div className="min-w-0 space-y-10">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-3xl text-[var(--ink)] sm:text-4xl">Your field notes</h1>
            <p className="mt-2 max-w-xl text-[var(--muted)] leading-relaxed">
              Everything you captured at hackathons, pitch nights, and rooms full of builders — in one
              calm surface.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <LoadingLink
              href="/connections/new"
              className="inline-flex items-center justify-center rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-medium text-[var(--ink)] transition hover:border-[var(--accent)]/50"
            >
              Add person
            </LoadingLink>
            <LoadingLink
              href="/capture"
              className="inline-flex items-center justify-center rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-ink)] transition hover:brightness-110"
            >
              New capture
            </LoadingLink>
          </div>
        </header>

        {events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)]/50 px-8 py-16 text-center">
            <p className="font-display text-xl text-[var(--ink)]">No events yet</p>
            <p className="mx-auto mt-2 max-w-md text-[var(--muted)] leading-relaxed">
              When you walk into a room, open Capture — dump names, sparks, and follow-ups in one
              pass. You can refine at home.
            </p>
            <LoadingLink
              href="/capture"
              className="mt-8 inline-flex rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-medium text-[var(--ink)] transition hover:border-[var(--accent)]/50"
            >
              Start first capture
            </LoadingLink>
          </div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {events.map((e) => (
              <li key={e.id}>
                <EventCard e={e} />
              </li>
            ))}
          </ul>
        )}
      </div>

      <aside className="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/40 p-4 lg:sticky lg:top-24 lg:self-start">
        <ConnectionsRosterClient connections={connections} variant="sidebar" />
      </aside>
    </main>
  );
}
