"use client";

import {
  CONNECTION_ROLE_OPTIONS,
  CONNECTION_SORT_OPTIONS,
  type ConnectionSortValue,
  connectionRoleLabel,
} from "@/lib/constants";
import { roleTagClass } from "@/lib/connection-role-styles";
import { sortConnections } from "@/lib/connection-sort";
import { ConnectionDeleteButton } from "@/components/ConnectionDeleteButton";
import { LoadingLink } from "@/components/LoadingLink";
import type { ConnectionRow } from "@/lib/types";
import { useMemo, useState } from "react";

type Variant = "sidebar" | "master";

export function ConnectionsRosterClient({
  connections,
  variant,
}: {
  connections: ConnectionRow[];
  variant: Variant;
}) {
  const [q, setQ] = useState("");
  const [activeRoles, setActiveRoles] = useState<Set<string>>(new Set());
  const [sort, setSort] = useState<ConnectionSortValue>("activity_desc");

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return connections.filter((c) => {
      if (query) {
        const hay = [
          c.full_name,
          c.company,
          c.role_title,
          c.email,
          c.phone,
          c.global_notes,
          ...(c.role_tags ?? []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(query)) return false;
      }
      if (activeRoles.size > 0) {
        const tags = c.role_tags ?? [];
        const overlap = [...activeRoles].some((r) => tags.includes(r));
        if (!overlap) return false;
      }
      return true;
    });
  }, [connections, q, activeRoles]);

  const sorted = useMemo(() => sortConnections(filtered, sort), [filtered, sort]);

  const toggleRole = (value: string) => {
    setActiveRoles((prev) => {
      const next = new Set(prev);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
  };

  const isSidebar = variant === "sidebar";

  return (
    <div className={isSidebar ? "space-y-4" : "space-y-8"}>
      {!isSidebar && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-3xl text-[var(--ink)] sm:text-4xl">Rolodex</h1>
            <p className="mt-2 max-w-xl text-[var(--muted)] leading-relaxed">
              Every handshake in one place — titles, tags, and contact rails. Filter by who they are,
              not only where you met them.
            </p>
            <p className="mt-2 text-xs text-[var(--muted)]">
              Downloads include your full list, sorted by role tags (then name), not the filters below.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
            <a
              href="/api/connections/export?format=xlsx"
              className="inline-flex items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm font-medium text-[var(--ink)] transition hover:border-[var(--accent)]/40 hover:text-[var(--accent)]"
            >
              Excel
            </a>
            <a
              href="/api/connections/export?format=pdf"
              className="inline-flex items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm font-medium text-[var(--ink)] transition hover:border-[var(--accent)]/40 hover:text-[var(--accent)]"
            >
              PDF
            </a>
            <LoadingLink
              href="/connections/new"
              className="inline-flex items-center justify-center rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-ink)] transition hover:brightness-110"
            >
              Add person
            </LoadingLink>
          </div>
        </div>
      )}

      {isSidebar && (
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
          <h2 className="font-display text-lg text-[var(--ink)]">Connections</h2>
          <LoadingLink
            href="/connections"
            className="text-xs font-medium text-[var(--accent)] underline-offset-2 hover:underline"
          >
            Open rolodex
          </LoadingLink>
        </div>
      )}

      <div className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:gap-3">
          <label className="min-w-0 flex-1">
            <span className={isSidebar ? "sr-only" : "mb-1.5 block text-sm text-[var(--muted)]"}>
              Search name, company, title, email, notes…
            </span>
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={isSidebar ? "Search connections…" : "Filter by any text…"}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm text-[var(--ink)] outline-none ring-[var(--accent)] placeholder:text-[var(--muted)] focus:ring-2"
            />
          </label>
          <label className="flex shrink-0 flex-col gap-1">
            <span className="text-xs text-[var(--muted)]">Sort</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as ConnectionSortValue)}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--ink)] outline-none ring-[var(--accent)] focus:ring-2"
            >
              {CONNECTION_SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto sm:max-h-none">
          {CONNECTION_ROLE_OPTIONS.map((chip) => {
            const on = activeRoles.has(chip.value);
            const short: Record<string, string> = {
              founder: "Founder",
              developer: "Dev",
              vc: "VC",
              angel_investor: "Angel",
              investor: "Investor",
              product: "Product",
              designer: "Design",
              operator: "Ops",
              student: "Student",
              media: "Media",
              recruiter: "Recruiter",
              researcher: "Research",
              other: "Other",
            };
            return (
              <button
                key={chip.value}
                type="button"
                onClick={() => toggleRole(chip.value)}
                title={chip.label}
                className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                  on
                    ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--accent)]"
                    : "border-[var(--border)] text-[var(--muted)] hover:border-[var(--border)]/80 hover:text-[var(--ink)]"
                }`}
              >
                {short[chip.value] ?? chip.label}
              </button>
            );
          })}
          {activeRoles.size > 0 && (
            <button
              type="button"
              onClick={() => setActiveRoles(new Set())}
              className="rounded-full px-2.5 py-1 text-xs text-[var(--muted)] underline-offset-2 hover:text-[var(--ink)] hover:underline"
            >
              Clear roles
            </button>
          )}
        </div>

        <p className="text-xs text-[var(--muted)]">
          Showing{" "}
          <span className="font-medium text-[var(--ink)]/90">{sorted.length}</span> of{" "}
          {connections.length}
        </p>
      </div>

      {sorted.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[var(--border)] py-8 text-center text-sm text-[var(--muted)]">
          No one matches. Try another search or clear role filters.
        </p>
      ) : isSidebar ? (
        <ul className="custom-scrollbar max-h-[min(70vh,520px)] space-y-3 overflow-y-auto pr-1">
          {sorted.map((c) => (
            <li key={c.id}>
              <ConnectionCardCompact c={c} />
            </li>
          ))}
        </ul>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {sorted.map((c) => (
            <li key={c.id}>
              <ConnectionCardMaster c={c} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ConnectionCardCompact({ c }: { c: ConnectionRow }) {
  const tags = c.role_tags ?? [];
  return (
    <div className="flex gap-0.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] transition hover:border-[var(--accent)]/35 hover:bg-[var(--surface-2)]">
      <LoadingLink
        href={`/connections/${c.id}`}
        className="min-w-0 flex-1 p-3 pr-1"
      >
        <p className="font-medium text-[var(--ink)] leading-snug">{c.full_name}</p>
        {(c.role_title || c.company) && (
          <p className="mt-0.5 text-xs text-[var(--muted)] line-clamp-2">
            {[c.role_title, c.company].filter(Boolean).join(" · ")}
          </p>
        )}
        {tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {tags.slice(0, 3).map((t) => (
              <span
                key={t}
                className={`rounded-full border px-1.5 py-0.5 text-[10px] font-medium ${roleTagClass(t)}`}
              >
                {connectionRoleLabel(t)}
              </span>
            ))}
            {tags.length > 3 && (
              <span className="text-[10px] text-[var(--muted)]">+{tags.length - 3}</span>
            )}
          </div>
        )}
      </LoadingLink>
      <div className="flex shrink-0 flex-col items-center border-l border-[var(--border)]/60 py-1">
        <ConnectionDeleteButton
          connectionId={c.id}
          fullName={c.full_name}
          layout="icon"
          className="rounded-none rounded-tr-[10px] p-2.5 text-[var(--muted)] transition hover:bg-red-500/15 hover:text-red-400 disabled:opacity-40"
        />
      </div>
    </div>
  );
}

function ConnectionCardMaster({ c }: { c: ConnectionRow }) {
  const tags = c.role_tags ?? [];
  return (
    <div className="relative h-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition hover:border-[var(--accent)]/40 hover:shadow-[0_0_0_1px_var(--glow)]">
      <ConnectionDeleteButton
        connectionId={c.id}
        fullName={c.full_name}
        layout="icon"
        className="absolute right-3 top-3 z-10 rounded-lg p-2 text-[var(--muted)] transition hover:bg-red-500/15 hover:text-red-400 disabled:opacity-40"
      />
      <LoadingLink
        href={`/connections/${c.id}`}
        className="group flex h-full flex-col p-5 pr-14"
      >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-display text-xl text-[var(--ink)] group-hover:text-[var(--accent)]">
          {c.full_name}
        </h3>
        <span className="shrink-0 text-xs text-[var(--muted)] opacity-0 transition group-hover:opacity-100">
          Edit →
        </span>
      </div>
      {(c.role_title || c.company) && (
        <p className="mt-1 text-sm text-[var(--muted)]">
          {[c.role_title, c.company].filter(Boolean).join(" · ")}
        </p>
      )}
      {tags.length > 0 ? (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {tags.map((t) => (
            <li
              key={t}
              className={`rounded-full border px-2 py-0.5 text-xs font-medium ${roleTagClass(t)}`}
            >
              {connectionRoleLabel(t)}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-xs italic text-[var(--muted)]">No role tags yet — add on edit.</p>
      )}
      <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 border-t border-[var(--border)] pt-3 text-xs text-[var(--accent)]">
        {c.email && <span className="truncate">{c.email}</span>}
        {c.phone && <span>{c.phone}</span>}
        {!c.email && !c.phone && <span className="text-[var(--muted)]">No contact on file</span>}
      </div>
      {c.global_notes && (
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--ink)]/75">{c.global_notes}</p>
      )}
      </LoadingLink>
    </div>
  );
}
