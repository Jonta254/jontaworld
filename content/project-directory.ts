export type DirectoryEntry = {
  slug: string;
  name: string;
  status: string;
  keywords: string;
};

/** Every search word must match the same project. Keep the original display order. */
export function searchDirectory(entries: readonly DirectoryEntry[], query: string, status = ""): DirectoryEntry[] {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return entries.filter(entry => {
    const haystack = `${entry.name} ${entry.status} ${entry.keywords}`.toLowerCase();
    return (!status || entry.status === status) && words.every(word => haystack.includes(word));
  });
}
