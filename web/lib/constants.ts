export const AREAS = [
  { value: "sf", label: "San Francisco" },
  { value: "south_bay", label: "South Bay / San Jose" },
  { value: "east_bay", label: "East Bay" },
  { value: "peninsula", label: "Peninsula" },
  { value: "north_bay", label: "North Bay" },
  { value: "other", label: "Other / remote" },
] as const;

export const EVENT_TYPE_OPTIONS = [
  { value: "hackathon", label: "Hackathon" },
  { value: "networking", label: "Networking" },
  { value: "pitch", label: "Pitch night" },
  { value: "vc", label: "VC / investor" },
  { value: "ai", label: "AI / ML" },
  { value: "agentic", label: "Agentic systems" },
  { value: "workshop", label: "Workshop" },
  { value: "conference", label: "Conference" },
  { value: "meetup", label: "Meetup" },
  { value: "other", label: "Other" },
] as const;

export type AreaValue = (typeof AREAS)[number]["value"];
export type EventTypeValue = (typeof EVENT_TYPE_OPTIONS)[number]["value"];

/** How you categorize someone for search & filters (separate from free-text role_title). */
export const CONNECTION_ROLE_OPTIONS = [
  { value: "founder", label: "Founder" },
  { value: "developer", label: "Developer / engineer" },
  { value: "vc", label: "VC" },
  { value: "angel_investor", label: "Angel investor" },
  { value: "investor", label: "Investor" },
  { value: "product", label: "Product" },
  { value: "designer", label: "Designer" },
  { value: "operator", label: "Operator / GTM" },
  { value: "student", label: "Student" },
  { value: "media", label: "Media / press" },
  { value: "recruiter", label: "Recruiter / HR" },
  { value: "researcher", label: "Researcher" },
  { value: "other", label: "Other" },
] as const;

export type ConnectionRoleValue = (typeof CONNECTION_ROLE_OPTIONS)[number]["value"];

const connectionRoleLabelMap = new Map(
  CONNECTION_ROLE_OPTIONS.map((o) => [o.value, o.label])
);

export function connectionRoleLabel(value: string): string {
  return connectionRoleLabelMap.get(value as ConnectionRoleValue) ?? value;
}

export const CONNECTION_SORT_OPTIONS = [
  { value: "activity_desc", label: "Recent activity first" },
  { value: "activity_asc", label: "Oldest activity first" },
  { value: "name_asc", label: "Name A–Z" },
  { value: "name_desc", label: "Name Z–A" },
] as const;

export type ConnectionSortValue = (typeof CONNECTION_SORT_OPTIONS)[number]["value"];

