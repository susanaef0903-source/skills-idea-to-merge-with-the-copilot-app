export type Bookmark = {
  url: string;
  slug: string;
};

const BASE62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function normalizeUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const withScheme = /^[a-z][a-z\d+.-]*:/i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(withScheme);
    if (!/^https?:$/i.test(parsed.protocol) || !parsed.hostname) return null;
    return parsed.href;
  } catch {
    return null;
  }
}

export function toBase62(value: number): string {
  let remaining = Math.max(0, Math.floor(value));
  if (remaining === 0) return '0';

  let result = '';
  while (remaining > 0) {
    result = BASE62[remaining % BASE62.length] + result;
    remaining = Math.floor(remaining / BASE62.length);
  }
  return result;
}

let generatedSequence = 0;

export function generateSlug(seed?: number): string {
  const source = seed === undefined
    ? Date.now() * 1000 + generatedSequence++
    : seed;
  return `mona-${toBase62(source)}`;
}

export function parseBookmarks(raw: string | null): Bookmark[] {
  if (!raw) return [];

  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];

    return value.filter((item): item is Bookmark => {
      if (!item || typeof item !== 'object') return false;
      const candidate = item as Record<string, unknown>;
      return typeof candidate.url === 'string'
        && typeof candidate.slug === 'string'
        && candidate.url.trim().length > 0
        && /^mona-[0-9a-zA-Z]+$/.test(candidate.slug);
    });
  } catch {
    return [];
  }
}

export function formatBookmark(bookmark: Bookmark): string {
  return `${bookmark.url} :: ${bookmark.slug}`;
}
