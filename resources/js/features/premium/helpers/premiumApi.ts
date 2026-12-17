export type CheckoutInterval = "monthly" | "annual";

function csrfToken(): string {
  if (typeof document === "undefined") {
    return "";
  }

  return (
    document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')
      ?.content ?? ""
  );
}

async function requestRedirect(
  path: string,
  body?: { interval: CheckoutInterval },
): Promise<string | null> {
  const response = await fetch(path, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-csrf-token": csrfToken(),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    return null;
  }

  const data = (await response.json().catch(() => null)) as {
    url?: unknown;
  } | null;

  return typeof data?.url === "string" && data.url !== "" ? data.url : null;
}

export function startCheckout(
  interval: CheckoutInterval,
): Promise<string | null> {
  return requestRedirect("/premium/checkout", { interval });
}

export function openPortal(): Promise<string | null> {
  return requestRedirect("/premium/portal");
}
