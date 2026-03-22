import type { ConnectionRoleValue } from "@/lib/constants";

/** Subtle pill accents per role for the rolodex UI. */
export function roleTagClass(tag: string): string {
  const map: Record<ConnectionRoleValue, string> = {
    founder: "border-amber-400/35 bg-amber-400/10 text-amber-100/90",
    developer: "border-sky-400/35 bg-sky-400/10 text-sky-100/90",
    vc: "border-violet-400/35 bg-violet-400/10 text-violet-100/90",
    angel_investor: "border-fuchsia-400/35 bg-fuchsia-400/10 text-fuchsia-100/90",
    investor: "border-purple-400/35 bg-purple-400/10 text-purple-100/90",
    product: "border-emerald-400/35 bg-emerald-400/10 text-emerald-100/90",
    designer: "border-rose-400/35 bg-rose-400/10 text-rose-100/90",
    operator: "border-cyan-400/35 bg-cyan-400/10 text-cyan-100/90",
    student: "border-lime-400/30 bg-lime-400/8 text-lime-100/85",
    media: "border-orange-400/35 bg-orange-400/10 text-orange-100/90",
    recruiter: "border-teal-400/35 bg-teal-400/10 text-teal-100/90",
    researcher: "border-indigo-400/35 bg-indigo-400/10 text-indigo-100/90",
    other: "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]",
  };
  return map[tag as ConnectionRoleValue] ?? map.other;
}
