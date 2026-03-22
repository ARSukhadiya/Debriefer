import { connectionRoleLabel } from "@/lib/constants";
import type { ConnectionRow } from "@/lib/types";

const HEADERS = [
  "Full name",
  "Company / org",
  "Roles",
  "Email",
  "Contact (phone)",
  "LinkedIn",
  "Website",
] as const;

/** Unlabeled contacts sort after everyone else; then by joined tags, then name. */
export function sortConnectionsByRolesThenName(list: ConnectionRow[]): ConnectionRow[] {
  return [...list].sort((a, b) => {
    const tagsA = [...(a.role_tags ?? [])].filter(Boolean).sort();
    const tagsB = [...(b.role_tags ?? [])].filter(Boolean).sort();
    const keyA = tagsA.length ? tagsA.join("|").toLowerCase() : "\uffff";
    const keyB = tagsB.length ? tagsB.join("|").toLowerCase() : "\uffff";
    if (keyA !== keyB) return keyA.localeCompare(keyB);
    return a.full_name.localeCompare(b.full_name, undefined, { sensitivity: "base" });
  });
}

export function connectionToExportRow(c: ConnectionRow): string[] {
  const roles = (c.role_tags ?? [])
    .filter(Boolean)
    .map((t) => connectionRoleLabel(t))
    .join("; ");

  return [
    c.full_name,
    c.company ?? "",
    roles,
    c.email ?? "",
    c.phone ?? "",
    c.linkedin ?? "",
    c.website ?? "",
  ];
}

export function connectionsToSheetRows(sorted: ConnectionRow[]): string[][] {
  return [Array.from(HEADERS), ...sorted.map(connectionToExportRow)];
}

export { HEADERS };
