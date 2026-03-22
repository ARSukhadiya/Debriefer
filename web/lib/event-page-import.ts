import type { AreaValue } from "@/lib/constants";

export type ImportedEventDetails = {
  title: string | null;
  event_date: string | null;
  location_label: string | null;
  organizer: string | null;
  event_url: string | null;
  description: string | null;
  suggested_area: AreaValue | null;
};

function decodeHtmlEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ");
}

function metaContent(html: string, prop: "property" | "name", key: string): string | null {
  const patterns = [
    new RegExp(
      `<meta[^>]+${prop}=["']${key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["'][^>]+content=["']([^"']*)["']`,
      "i"
    ),
    new RegExp(
      `<meta[^>]+content=["']([^"']*)["'][^>]+${prop}=["']${key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["']`,
      "i"
    ),
  ];
  for (const re of patterns) {
    const m = html.match(re);
    if (m?.[1]) return decodeHtmlEntities(m[1]).trim() || null;
  }
  return null;
}

function stripTags(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function titleFromHtml(html: string): string | null {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!m?.[1]) return null;
  const t = stripTags(m[1]);
  return t || null;
}

function normalizeTypes(t: unknown): string[] {
  if (t == null) return [];
  if (Array.isArray(t)) return t.map((x) => String(x));
  return [String(t)];
}

function isEventType(types: string[]): boolean {
  return types.some((x) => /businessevent|event|socialevent|educationevent/i.test(x));
}

function collectEventNodes(node: unknown, out: Record<string, unknown>[]): void {
  if (node == null || typeof node !== "object") return;
  const o = node as Record<string, unknown>;

  if (Array.isArray(o["@graph"])) {
    for (const item of o["@graph"]) collectEventNodes(item, out);
  }

  const types = normalizeTypes(o["@type"]);
  if (isEventType(types)) {
    out.push(o);
  }

  for (const [k, v] of Object.entries(o)) {
    if (k === "@graph" || k === "@context") continue;
    if (Array.isArray(v)) v.forEach((x) => collectEventNodes(x, out));
    else if (v && typeof v === "object") collectEventNodes(v, out);
  }
}

function parseJsonLdEvents(html: string): Record<string, unknown>[] {
  const found: Record<string, unknown>[] = [];
  const re = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    const raw = m[1].trim();
    if (!raw) continue;
    try {
      const json = JSON.parse(raw) as unknown;
      if (Array.isArray(json)) {
        for (const item of json) collectEventNodes(item, found);
      } else {
        collectEventNodes(json, found);
      }
    } catch {
      /* ignore malformed */
    }
  }
  return found;
}

function locationToString(loc: unknown): string | null {
  if (typeof loc === "string") return loc.trim() || null;
  if (!loc || typeof loc !== "object") return null;
  const o = loc as Record<string, unknown>;
  const t = normalizeTypes(o["@type"]).join(" ");
  if (/VirtualLocation/i.test(t) && typeof o.url === "string") {
    return `Online — ${o.url}`;
  }
  const name = typeof o.name === "string" ? o.name : null;
  const addr = o.address;
  if (typeof addr === "string") {
    return name ? `${name} — ${addr}` : addr;
  }
  if (addr && typeof addr === "object") {
    const a = addr as Record<string, unknown>;
    const parts = [a.streetAddress, a.addressLocality, a.addressRegion, a.postalCode]
      .map((x) => (typeof x === "string" ? x : null))
      .filter(Boolean)
      .join(", ");
    if (name && parts) return `${name} — ${parts}`;
    if (name) return name;
    if (parts) return parts;
  }
  return name;
}

function organizerToString(org: unknown): string | null {
  if (typeof org === "string") return org.trim() || null;
  if (!org || typeof org !== "object") return null;
  const o = org as Record<string, unknown>;
  if (typeof o.name === "string") return o.name;
  return null;
}

function startDateToYmd(iso: unknown): string | null {
  if (typeof iso !== "string" || !iso.trim()) return null;
  const d = iso.trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(d)) return d.slice(0, 10);
  const parsed = new Date(d);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().slice(0, 10);
}

function guessAreaFromLocation(text: string | null): AreaValue | null {
  if (!text) return null;
  const s = text.toLowerCase();

  if (/\bberkeley\b|\boakland\b|\bhayward\b|\bwalnut creek\b|\beast bay\b|\balameda\b/i.test(s)) {
    return "east_bay";
  }
  if (
    /\bsan francisco\b|\bsf\b|\bsoma\b|\bmission\b|\bfinancial district\b|\bcastro\b|\bmarina\b/i.test(
      s
    )
  ) {
    return "sf";
  }
  if (
    /\bsan jose\b|\bsanta clara\b|\bcupertino\b|\bsunnyvale\b|\bmountain view\b|\bpalo alto\b|\bsouth bay\b|\bsilicon valley\b|\bsanta clara county\b/i.test(
      s
    )
  ) {
    return "south_bay";
  }
  if (/\bfremont\b/.test(s)) return "east_bay";
  if (/\bredwood\b|\bmenlo park\b|\bsan mateo\b|\bpeninsula\b|\burlingame\b/i.test(s)) {
    return "peninsula";
  }
  if (/\bmarin\b|\bnapa\b|\bsonoma\b|\bnorth bay\b/i.test(s)) return "north_bay";
  return null;
}

export function parseEventHtml(html: string, pageUrl: string): ImportedEventDetails {
  const events = parseJsonLdEvents(html);
  const ev = events[0];

  let title: string | null = null;
  let event_date: string | null = null;
  let location_label: string | null = null;
  let organizer: string | null = null;
  let description: string | null = null;
  let canonical: string | null = null;

  if (ev) {
    if (typeof ev.name === "string") title = ev.name;
    event_date = startDateToYmd(ev.startDate);
    location_label = locationToString(ev.location);
    organizer = organizerToString(ev.organizer);
    if (typeof ev.description === "string") description = stripTags(ev.description).slice(0, 8000);
    if (typeof ev.url === "string") canonical = ev.url;
  }

  title =
    title ||
    metaContent(html, "property", "og:title") ||
    metaContent(html, "name", "twitter:title") ||
    titleFromHtml(html);

  description =
    description ||
    metaContent(html, "property", "og:description") ||
    metaContent(html, "name", "description") ||
    metaContent(html, "name", "twitter:description");

  canonical =
    canonical ||
    metaContent(html, "property", "og:url") ||
    pageUrl;

  const suggested_area = guessAreaFromLocation(location_label) || guessAreaFromLocation(title);

  return {
    title: title?.trim() || null,
    event_date,
    location_label: location_label?.trim() || null,
    organizer: organizer?.trim() || null,
    event_url: canonical?.trim() || pageUrl,
    description: description?.trim() || null,
    suggested_area,
  };
}
