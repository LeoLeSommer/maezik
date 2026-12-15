export function slugPreviewUrl(baseUrl: string, slug: string): string {
  const base = baseUrl.replace(/\/+$/, "");
  const path = slug.trim().replace(/^\/+/, "");

  return `${base}/${path}`;
}
