const MEDIA_PREFIX = "media:";

export function isMediaRef(uri: string): boolean {
  return uri.startsWith(MEDIA_PREFIX);
}

export function resolveMediaUri(uri: string, baseUrl: string): string {
  if (!isMediaRef(uri)) {
    return uri;
  }

  const key = uri.slice(MEDIA_PREFIX.length);
  const base = baseUrl.replace(/\/+$/, "");

  return base === "" ? key : `${base}/${key}`;
}

function csrfToken(): string {
  if (typeof document === "undefined") {
    return "";
  }

  return (
    document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')
      ?.content ?? ""
  );
}

function currentSlug(): string {
  if (typeof window === "undefined") {
    return "";
  }

  return window.location.pathname.split("/").filter(Boolean)[0] ?? "";
}

export async function saveMedia(file: File): Promise<string> {
  const slug = currentSlug();

  if (slug === "") {
    return "";
  }

  const body = new FormData();

  body.append("file", file);

  try {
    const response = await fetch(`/${slug}/media`, {
      method: "POST",
      headers: { "x-csrf-token": csrfToken() },
      body,
    });

    if (response.status === 401) {
      window.location.assign("/login");

      return "";
    }

    if (!response.ok) {
      return "";
    }

    const data = (await response.json()) as { key?: string };

    return typeof data.key === "string" && data.key !== ""
      ? `${MEDIA_PREFIX}${data.key}`
      : "";
  } catch {
    return "";
  }
}
