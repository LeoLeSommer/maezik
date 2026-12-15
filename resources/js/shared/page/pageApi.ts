import type { PageDocument } from "./types";

export type SaveResult =
  | { status: "saved"; revision: number }
  | { status: "conflict" }
  | { status: "invalid"; errors: string[] }
  | { status: "unauthenticated" };

function csrfToken(): string {
  if (typeof document === "undefined") {
    return "";
  }

  return (
    document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')
      ?.content ?? ""
  );
}

export async function patchPage(
  slug: string,
  body: {
    revision: number;
    content: PageDocument;
    onboardingComplete?: boolean;
  },
  keepalive = false,
): Promise<SaveResult> {
  const response = await fetch(`/${encodeURIComponent(slug)}`, {
    method: "PATCH",
    headers: {
      "content-type": "application/json",
      "x-csrf-token": csrfToken(),
    },
    body: JSON.stringify(body),
    keepalive,
  });

  if (response.status === 401) {
    return { status: "unauthenticated" };
  }

  if (response.status === 409) {
    return { status: "conflict" };
  }

  if (response.status === 422) {
    const data = (await response.json().catch(() => null)) as {
      errors?: unknown;
    } | null;

    return {
      status: "invalid",
      errors: Array.isArray(data?.errors)
        ? data.errors.filter(
            (error): error is string => typeof error === "string",
          )
        : [],
    };
  }

  if (!response.ok) {
    throw new Error(`Saving the page failed with status ${response.status}`);
  }

  const data = (await response.json()) as { revision?: number };

  return {
    status: "saved",
    revision: typeof data.revision === "number" ? data.revision : body.revision,
  };
}
