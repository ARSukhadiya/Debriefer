import type { ConnectionSortValue } from "@/lib/constants";
import type { ConnectionRow } from "@/lib/types";

/** Latest touch: max(latest linked event date, profile updated_at). */
export function connectionActivityRank(c: ConnectionRow): number {
  const eventTs = c.last_event_date
    ? Date.parse(`${c.last_event_date}T12:00:00.000Z`)
    : 0;
  const updatedTs = Date.parse(c.updated_at);
  const u = Number.isNaN(updatedTs) ? 0 : updatedTs;
  const e = Number.isNaN(eventTs) ? 0 : eventTs;
  return Math.max(e, u);
}

export function sortConnections(
  list: ConnectionRow[],
  sort: ConnectionSortValue
): ConnectionRow[] {
  const arr = [...list];
  const byName = (a: ConnectionRow, b: ConnectionRow) =>
    a.full_name.localeCompare(b.full_name, undefined, { sensitivity: "base" });

  switch (sort) {
    case "name_asc":
      return arr.sort(byName);
    case "name_desc":
      return arr.sort((a, b) => byName(b, a));
    case "activity_desc":
      return arr.sort((a, b) => connectionActivityRank(b) - connectionActivityRank(a));
    case "activity_asc":
      return arr.sort((a, b) => connectionActivityRank(a) - connectionActivityRank(b));
    default:
      return arr;
  }
}
