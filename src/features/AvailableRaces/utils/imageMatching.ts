export type AssetImageEntry = {
  slug: string;
  url: string;
};

/**
 * Normaliza un nombre o clave a un slug comparable sin backtracking de regex.
 */
export function slugifyAssetKey(value: string): string {
  const normalized = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');

  let start = 0;
  let end = normalized.length;
  while (start < end && normalized[start] === '-') start += 1;
  while (end > start && normalized[end - 1] === '-') end -= 1;
  return normalized.slice(start, end);
}

export function extractAssetSlug(path: string): string {
  const fileName = path.split(/[/\\]/).pop() ?? '';
  const dotIndex = fileName.lastIndexOf('.');
  const baseName = dotIndex > 0 ? fileName.slice(0, dotIndex) : fileName;
  return slugifyAssetKey(baseName);
}

export function buildAssetEntries(
  imageMap: Record<string, string>,
  sortByLengthDesc = false,
): AssetImageEntry[] {
  return Object.entries(imageMap)
    .map(([path, url]) => ({ slug: extractAssetSlug(path), url }))
    .filter((entry) => entry.slug.length > 0 && Boolean(entry.url))
    .sort((a, b) => {
      if (sortByLengthDesc && b.slug.length !== a.slug.length) {
        return b.slug.length - a.slug.length;
      }
      return a.slug.localeCompare(b.slug);
    });
}
