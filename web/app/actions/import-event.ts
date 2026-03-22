"use server";

import { type ImportedEventDetails, parseEventHtml } from "@/lib/event-page-import";
import { assertPublicHttpUrl } from "@/lib/safe-fetch-url";
import { createClient } from "@/lib/supabase/server";

export type ImportEventResult =
  | { ok: true; data: ImportedEventDetails }
  | { ok: false; error: string };

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";

export async function importEventDetailsFromUrl(url: string): Promise<ImportEventResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "You must be signed in." };

  let safeUrl: URL;
  try {
    safeUrl = assertPublicHttpUrl(url);
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Invalid URL" };
  }

  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), 18_000);

  try {
    const res = await fetch(safeUrl.toString(), {
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": UA,
        Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
      cache: "no-store",
    });

    if (!res.ok) {
      return { ok: false, error: `Page returned ${res.status}. Try again or paste details manually.` };
    }

    const ctype = res.headers.get("content-type") ?? "";
    if (!ctype.includes("text/html") && !ctype.includes("application/xhtml")) {
      return { ok: false, error: "That URL did not return HTML. Paste details manually." };
    }

    const html = await res.text();
    if (html.length > 2_500_000) {
      return { ok: false, error: "Page is too large to import." };
    }

    const data = parseEventHtml(html, safeUrl.toString());

    if (!data.title && !data.description && !data.event_date) {
      return {
        ok: false,
        error:
          "Could not find event data on that page (no JSON-LD Event or Open Graph). Paste details manually or try the canonical event link.",
      };
    }

    return { ok: true, data };
  } catch (e) {
    if (e instanceof Error && e.name === "AbortError") {
      return { ok: false, error: "Request timed out. Try again." };
    }
    return {
      ok: false,
      error: "Could not fetch that page. It may block automated requests — paste details manually.",
    };
  } finally {
    clearTimeout(t);
  }
}
