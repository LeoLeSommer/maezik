import {
  extractSpotifyBackground,
  getSpotifyEmbedUrl,
  getSpotifyItem,
} from "@/features/home/widgets/spotify/spotify";

export const dynamic = "force-dynamic";

const REQUEST_TIMEOUT_MS = 8000;

export async function GET(request: Request) {
  const rawUrl = new URL(request.url).searchParams.get("url") ?? "";
  const item = getSpotifyItem(rawUrl);

  if (!item) {
    return Response.json({ error: "invalid-url" }, { status: 400 });
  }

  let response: Response;

  try {
    response = await fetch(getSpotifyEmbedUrl(item), {
      cache: "no-store",
      headers: {
        accept: "text/html,application/xhtml+xml",
        "accept-language": "en-US,en;q=0.9",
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

  let html: string;

  try {
    html = await response.text();
  } catch {
    return Response.json({ error: "unreadable" }, { status: 502 });
  }

  const background = extractSpotifyBackground(html);

  if (!background) {
    return Response.json({ error: "unresolved" }, { status: 502 });
  }

  return Response.json(
    { background },
    { headers: { "cache-control": "no-store" } },
  );
}
