"use client";

import { createEventFromCapture } from "@/app/actions/events";
import { importEventDetailsFromUrl } from "@/app/actions/import-event";
import { AREAS, EVENT_TYPE_OPTIONS } from "@/lib/constants";
import { LoadingLink } from "@/components/LoadingLink";
import { useLoadingOverlay } from "@/components/LoadingOverlayProvider";
import { useCallback, useState } from "react";

const field =
  "w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-[var(--ink)] outline-none ring-[var(--accent)] focus:ring-2";
const textareaField = `${field} resize-y`;

type Props = { defaultDate: string };

export function CaptureForm({ defaultDate }: Props) {
  const { withLoading, isLoading } = useLoadingOverlay();
  const [importUrl, setImportUrl] = useState("");
  const [importMessage, setImportMessage] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [eventDate, setEventDate] = useState(defaultDate);
  const [area, setArea] = useState("sf");
  const [locationLabel, setLocationLabel] = useState("");
  const [organizer, setOrganizer] = useState("");
  const [eventUrl, setEventUrl] = useState("");
  const [selectedTypes, setSelectedTypes] = useState<Set<string>>(new Set());
  const [vibeRating, setVibeRating] = useState("");
  const [rawCapture, setRawCapture] = useState("");
  const [people, setPeople] = useState("");
  const [learnings, setLearnings] = useState("");
  const [ideasDomains, setIdeasDomains] = useState("");
  const [projectHooks, setProjectHooks] = useState("");
  const [followUps, setFollowUps] = useState("");
  const [links, setLinks] = useState("");

  const [submitError, setSubmitError] = useState<string | null>(null);

  const toggleType = useCallback((value: string) => {
    setSelectedTypes((prev) => {
      const next = new Set(prev);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
  }, []);

  const loadEventDetails = async () => {
    setImportMessage(null);
    const u = importUrl.trim();
    if (!u) {
      setImportMessage("Paste an event page URL first.");
      return;
    }

    const result = await withLoading(() => importEventDetailsFromUrl(u));

    if (!result.ok) {
      setImportMessage(result.error);
      return;
    }

    const d = result.data;
    if (d.title) setTitle(d.title);
    if (d.event_date) setEventDate(d.event_date);
    if (d.location_label) setLocationLabel(d.location_label);
    if (d.organizer) setOrganizer(d.organizer);
    if (d.event_url) setEventUrl(d.event_url);

    if (d.suggested_area) setArea(d.suggested_area);

    if (d.description?.trim()) {
      const block = d.description.trim();
      setRawCapture((prev) => {
        if (prev.includes("Imported from event page")) return prev;
        const header = "— Imported from event page —\n\n";
        return prev.trim() ? `${header}${block}\n\n${prev}` : `${header}${block}`;
      });
    }

    setLinks((prev) => {
      const canonical = (d.event_url ?? u).trim();
      const line = `Event page | ${canonical}`;
      if (prev.includes(canonical)) return prev;
      return prev.trim() ? `${prev.trim()}\n${line}` : line;
    });

    setImportMessage("Filled what we could find. Review and edit, then save.");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!title.trim()) {
      setSubmitError("Title is required.");
      return;
    }
    const fd = new FormData();
    fd.append("title", title.trim());
    fd.append("event_date", eventDate);
    fd.append("area", area);
    fd.append("location_label", locationLabel);
    fd.append("organizer", organizer);
    fd.append("event_url", eventUrl);
    fd.append("raw_capture", rawCapture);
    fd.append("learnings", learnings);
    fd.append("ideas_domains", ideasDomains);
    fd.append("project_hooks", projectHooks);
    fd.append("follow_ups", followUps);
    fd.append("links", links);
    fd.append("people", people);
    if (vibeRating) fd.append("vibe_rating", vibeRating);
    for (const t of selectedTypes) fd.append("event_types", t);

    try {
      const result = await withLoading(() => createEventFromCapture(fd));
      if (result && typeof result === "object" && "error" in result && result.error) {
        setSubmitError(result.error);
      }
    } catch {
      /* successful save uses redirect */
    }
  };

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-[var(--ink)]">Capture</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Optimized for thumbs between conversations — save now, structure later.
          </p>
        </div>
        <LoadingLink
          href="/"
          className="text-sm text-[var(--muted)] underline-offset-2 hover:text-[var(--ink)] hover:underline"
        >
          ← Dashboard
        </LoadingLink>
      </div>

      <div className="mb-8 space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
          Load from event page
        </h2>
        <p className="text-sm text-[var(--muted)] leading-relaxed">
          Paste a public link (Luma, Eventbrite, Meetup, etc.). We read{" "}
          <strong className="text-[var(--ink)]/90">structured data &amp; Open Graph</strong> from the
          HTML — no account needed. Some sites block bots; if import fails, paste details manually.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
          <input
            type="url"
            value={importUrl}
            onChange={(e) => setImportUrl(e.target.value)}
            className={field}
            placeholder="https://lu.ma/… or https://www.eventbrite.com/e/…"
            autoComplete="url"
          />
          <button
            type="button"
            onClick={loadEventDetails}
            disabled={isLoading}
            className="shrink-0 rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-medium text-[var(--ink)] transition hover:border-[var(--accent)]/60 hover:bg-[var(--surface-2)] disabled:opacity-50"
          >
            {isLoading ? "Loading…" : "Load event details"}
          </button>
        </div>
        {importMessage && (
          <p
            className={`text-sm ${importMessage.startsWith("Filled") ? "text-emerald-400/90" : "text-amber-200/90"}`}
            role="status"
          >
            {importMessage}
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-10">
        {submitError && (
          <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {submitError}
          </p>
        )}

        <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
            Event
          </h2>
          <label className="block space-y-1.5">
            <span className="text-sm text-[var(--muted)]">Title *</span>
            <input
              name="title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={field}
              placeholder="e.g. SF Agentic AI Meetup #12"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-sm text-[var(--muted)]">Date</span>
              <input
                name="event_date"
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className={field}
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-sm text-[var(--muted)]">Area</span>
              <select
                name="area"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className={field}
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
            <span className="text-sm text-[var(--muted)]">Venue / address hint</span>
            <input
              name="location_label"
              value={locationLabel}
              onChange={(e) => setLocationLabel(e.target.value)}
              className={field}
              placeholder="Building, neighborhood, or map pin name"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-sm text-[var(--muted)]">Organizer</span>
              <input
                name="organizer"
                value={organizer}
                onChange={(e) => setOrganizer(e.target.value)}
                className={field}
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-sm text-[var(--muted)]">Event URL</span>
              <input
                name="event_url"
                type="url"
                value={eventUrl}
                onChange={(e) => setEventUrl(e.target.value)}
                className={field}
                placeholder="https://"
              />
            </label>
          </div>
          <fieldset className="space-y-2">
            <legend className="text-sm text-[var(--muted)]">Types (any)</legend>
            <div className="flex flex-wrap gap-2">
              {EVENT_TYPE_OPTIONS.map((t) => (
                <label
                  key={t.value}
                  className={`flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${
                    selectedTypes.has(t.value)
                      ? "border-[var(--accent)] text-[var(--accent)]"
                      : "border-[var(--border)] bg-[var(--bg)]"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedTypes.has(t.value)}
                    onChange={() => toggleType(t.value)}
                    className="sr-only"
                  />
                  {t.label}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="block space-y-1.5">
            <span className="text-sm text-[var(--muted)]">Energy (optional)</span>
            <select
              name="vibe_rating"
              value={vibeRating}
              onChange={(e) => setVibeRating(e.target.value)}
              className={field}
            >
              <option value="">—</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n} — {["flat", "okay", "good", "great", "electric"][n - 1]}
                </option>
              ))}
            </select>
          </label>
        </section>

        <section className="space-y-4 rounded-2xl border border-[var(--accent)]/25 bg-[var(--surface)] p-6 shadow-[0_0_0_1px_var(--glow)]">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
            Live dump
          </h2>
          <label className="block space-y-1.5">
            <span className="text-sm text-[var(--muted)]">Stream of consciousness</span>
            <textarea
              name="raw_capture"
              rows={6}
              value={rawCapture}
              onChange={(e) => setRawCapture(e.target.value)}
              className={textareaField}
              placeholder="Talk tracks, quotes, URLs shouted from stage, half-formed ideas…"
            />
          </label>
        </section>

        <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
            People
          </h2>
          <p className="text-sm text-[var(--muted)]">
            One person per line:{" "}
            <code className="rounded bg-[var(--bg)] px-1.5 py-0.5 text-[var(--ink)]">
              Name | company | what you discussed
            </code>
          </p>
          <textarea
            name="people"
            rows={5}
            value={people}
            onChange={(e) => setPeople(e.target.value)}
            className={`${textareaField} font-mono text-sm`}
            placeholder={
              "Ada Hwang | Northwind AI | wants evals for tool-use\nJordan | a16z speedrun | intro to their infra partner"
            }
          />
        </section>

        <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
            Afterglow
          </h2>
          <label className="block space-y-1.5">
            <span className="text-sm text-[var(--muted)]">Learnings & themes</span>
            <textarea
              name="learnings"
              rows={4}
              value={learnings}
              onChange={(e) => setLearnings(e.target.value)}
              className={textareaField}
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm text-[var(--muted)]">Ideas, domains, markets</span>
            <textarea
              name="ideas_domains"
              rows={3}
              value={ideasDomains}
              onChange={(e) => setIdeasDomains(e.target.value)}
              className={textareaField}
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm text-[var(--muted)]">Project hooks (yours or theirs)</span>
            <textarea
              name="project_hooks"
              rows={3}
              value={projectHooks}
              onChange={(e) => setProjectHooks(e.target.value)}
              className={textareaField}
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm text-[var(--muted)]">Follow-ups for you</span>
            <textarea
              name="follow_ups"
              rows={3}
              value={followUps}
              onChange={(e) => setFollowUps(e.target.value)}
              className={textareaField}
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm text-[var(--muted)]">
              Links (one per line: label | url or raw url)
            </span>
            <textarea
              name="links"
              rows={3}
              value={links}
              onChange={(e) => setLinks(e.target.value)}
              className={`${textareaField} font-mono text-sm`}
              placeholder={"deck | https://…\nhttps://github.com/…"}
            />
          </label>
        </section>

        <div className="flex flex-wrap items-center justify-end gap-3 pb-12">
          <LoadingLink
            href="/"
            className="rounded-xl px-4 py-3 text-sm text-[var(--muted)] hover:text-[var(--ink)]"
          >
            Cancel
          </LoadingLink>
          <button
            type="submit"
            disabled={isLoading}
            className="rounded-xl bg-[var(--accent)] px-8 py-3 text-sm font-semibold text-[var(--accent-ink)] transition hover:brightness-110 disabled:opacity-50"
          >
            {isLoading ? "Saving…" : "Save event"}
          </button>
        </div>
      </form>
    </>
  );
}
