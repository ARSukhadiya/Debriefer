import { CONNECTION_ROLE_OPTIONS } from "@/lib/constants";
import type { ConnectionRow } from "@/lib/types";

const field =
  "w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-[var(--ink)] outline-none ring-[var(--accent)] focus:ring-2";
const textareaField = `${field} resize-y`;

type Defaults = Partial<
  Pick<
    ConnectionRow,
    | "full_name"
    | "company"
    | "role_title"
    | "phone"
    | "email"
    | "linkedin"
    | "x_handle"
    | "website"
    | "global_notes"
  >
> & { role_tags?: string[] };

export function ConnectionFields({ defaults }: { defaults: Defaults }) {
  const tags = new Set(defaults.role_tags ?? []);

  return (
    <div className="space-y-6">
      <section className="space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
          Identity
        </h2>
        <label className="block space-y-1.5">
          <span className="text-sm text-[var(--muted)]">Full name *</span>
          <input
            name="full_name"
            required
            defaultValue={defaults.full_name ?? ""}
            className={field}
            placeholder="Jordan Lee"
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-sm text-[var(--muted)]">Company / org</span>
            <input name="company" defaultValue={defaults.company ?? ""} className={field} />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm text-[var(--muted)]">Title (free text)</span>
            <input
              name="role_title"
              defaultValue={defaults.role_title ?? ""}
              className={field}
              placeholder="Partner, Staff engineer, …"
            />
          </label>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
          Roles (filter tags)
        </h2>
        <p className="text-sm text-[var(--muted)] leading-relaxed">
          Pick every hat they wear — you can filter the rolodex by these.
        </p>
        <div className="flex flex-wrap gap-2">
          {CONNECTION_ROLE_OPTIONS.map((o) => (
            <label
              key={o.value}
              className="flex cursor-pointer items-center rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-sm text-[var(--muted)] transition has-[:checked]:border-[var(--accent)] has-[:checked]:bg-[var(--accent)]/15 has-[:checked]:text-[var(--accent)]"
            >
              <input
                type="checkbox"
                name="role_tags"
                value={o.value}
                defaultChecked={tags.has(o.value)}
                className="sr-only"
              />
              {o.label}
            </label>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
          Contact
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-sm text-[var(--muted)]">Email</span>
            <input
              name="email"
              type="email"
              defaultValue={defaults.email ?? ""}
              className={field}
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm text-[var(--muted)]">Phone</span>
            <input name="phone" type="tel" defaultValue={defaults.phone ?? ""} className={field} />
          </label>
        </div>
        <label className="block space-y-1.5">
          <span className="text-sm text-[var(--muted)]">LinkedIn</span>
          <input name="linkedin" defaultValue={defaults.linkedin ?? ""} className={field} placeholder="URL or handle" />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-sm text-[var(--muted)]">X / Twitter</span>
            <input name="x_handle" defaultValue={defaults.x_handle ?? ""} className={field} />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm text-[var(--muted)]">Website</span>
            <input name="website" defaultValue={defaults.website ?? ""} className={field} />
          </label>
        </div>
        <label className="block space-y-1.5">
          <span className="text-sm text-[var(--muted)]">Notes (relationship, intro path, reminders)</span>
          <textarea
            name="global_notes"
            rows={5}
            defaultValue={defaults.global_notes ?? ""}
            className={textareaField}
          />
        </label>
      </section>
    </div>
  );
}
