/**
 * Basic SSRF guard: only http(s) to public hosts (no loopback, link-local, metadata, common private ranges).
 */
export function assertPublicHttpUrl(raw: string): URL {
  let u: URL;
  try {
    u = new URL(raw.trim());
  } catch {
    throw new Error("Invalid URL");
  }

  if (u.protocol !== "http:" && u.protocol !== "https:") {
    throw new Error("Only http and https URLs are allowed");
  }

  const host = u.hostname.toLowerCase();

  if (
    host === "localhost" ||
    host === "0.0.0.0" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local")
  ) {
    throw new Error("That URL is not allowed");
  }

  if (host === "metadata.google.internal" || host === "metadata" || host === "169.254.169.254") {
    throw new Error("That URL is not allowed");
  }

  const ipv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
  const m = host.match(ipv4);
  if (m) {
    const [, a, b] = m.map(Number);
    if (a === 10) throw new Error("That URL is not allowed");
    if (a === 127) throw new Error("That URL is not allowed");
    if (a === 0) throw new Error("That URL is not allowed");
    if (a === 169 && b === 254) throw new Error("That URL is not allowed");
    if (a === 192 && b === 168) throw new Error("That URL is not allowed");
    if (a === 172 && b >= 16 && b <= 31) throw new Error("That URL is not allowed");
  }

  if (host.startsWith("[") && host.includes("::1")) {
    throw new Error("That URL is not allowed");
  }

  return u;
}
