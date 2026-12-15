const SLUG_ERROR_KEYS: Record<string, string> = {
  "This address is not available.": "slug.errors.unavailable",
  "This address is already taken.": "slug.errors.taken",
};

export function slugErrorKey(message: string): string | null {
  return SLUG_ERROR_KEYS[message] ?? null;
}

export function slugPreviewUrl(baseUrl: string, slug: string): string {
  const base = baseUrl.replace(/\/+$/, "");
  const path = slug.trim().replace(/^\/+/, "");

  return `${base}/${path}`;
}
