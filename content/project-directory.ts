export type DirectoryEntry = {
  slug: string;
  name: string;
  status: string;
  keywords: string;
};

/** Normalize accents and common technology/name separators without changing display text. */
function normalize(value: string): string {
  return value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[._/\-]+/g, " ");
}

/** Every search word must match the same project. Keep the original display order. */
export function searchDirectory(entries: readonly DirectoryEntry[], query: string, status = ""): DirectoryEntry[] {
  const words = normalize(query).trim().split(/\s+/).filter(Boolean);
  if (query.trim() && words.length === 0) return [];
  return entries.filter(entry => {
    const haystack = normalize(`${entry.name} ${entry.status} ${entry.keywords}`);
    return (!status || entry.status === status) && words.every(word => haystack.includes(word));
  });
}
