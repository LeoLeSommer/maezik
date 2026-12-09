import { parseBandcampPageUrl } from "@/features/home/widgets/bandcamp/bandcamp";
import { extractBandcampItemId } from "@/features/home/widgets/bandcamp/bandcampPage";

export const dynamic = "force-dynamic";

const REQUEST_TIMEOUT_MS = 8000;
// Bandcamp challenges browser-like clients; a curl UA is served the page.
const USER_AGENT = "curl/8.7.1";

export async function GET(request: Request) {
  const rawUrl = new URL(request.url).searchParams.get("url") ?? "";
  const page = parseBandcampPageUrl(rawUrl);

  if (!page) {
    return Response.json({ error: "invalid-url" }, { status: 400 });
  }

  let response: Response;

  try {
    response = await fetch(page.url, {
      cache: "no-store",
      headers: {
        accept: "text/html,application/xhtml+xml",
        "accept-language": "en-US,en;q=0.9",
        "user-agent": USER_AGENT,
      },
      redirect: "follow",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    return Response.json({ error: "unreachable" }, { status: 502 });
  }

  if (!response.ok) {
    return Response.json({ error: "upstream" }, { status: 502 });
  }

  if (!parseBandcampPageUrl(response.url)) {
    return Response.json({ error: "invalid-redirect" }, { status: 502 });
  }

  let html: string;

  try {
    html = await response.text();
  } catch {
    return Response.json({ error: "unreadable" }, { status: 502 });
  }

  const itemId = extractBandcampItemId(html);

  if (itemId === "") {
    return Response.json({ error: "unresolved" }, { status: 502 });
  }

  return Response.json(
    { itemId, itemType: page.itemType },
    { headers: { "cache-control": "no-store" } },
  );
}
