import { AREAS, EVENT_TYPE_OPTIONS } from "@/lib/constants";

export function areaLabel(value: string): string {
  return AREAS.find((a) => a.value === value)?.label ?? value;
}

export function eventTypeLabels(types: string[]): string[] {
  const m = new Map<string, string>(
    EVENT_TYPE_OPTIONS.map((o): [string, string] => [o.value, o.label])
  );
  return types.map((t) => m.get(t) ?? t);
}

export function formatDate(isoDate: string): string {
  const d = new Date(isoDate + "T12:00:00");
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
