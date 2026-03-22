export function parsePeopleLines(block: string): {
  name: string;
  company?: string;
  notes?: string;
}[] {
  return block
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split("|").map((p) => p.trim());
      const name = parts[0] ?? "";
      return {
        name,
        company: parts[1] || undefined,
        notes: parts[2] || undefined,
      };
    })
    .filter((p) => p.name.length > 0);
}

export function parseLinkLines(block: string): { label: string; url: string }[] {
  return block
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      if (line.includes("|")) {
        const [a, b] = line.split("|").map((s) => s.trim());
        const label = a || b || line;
        const url = b || a || line;
        return { label, url };
      }
      return { label: line, url: line };
    })
    .filter((l) => l.url.length > 0);
}
