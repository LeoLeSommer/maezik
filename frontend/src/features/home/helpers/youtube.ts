const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;
const SCHEME_PATTERN = /^[a-z][a-z0-9+.-]*:\/\//i;

export function getYoutubeVideoId(input: string): string {
  const trimmed = input.trim();

  if (trimmed === "") {
    return "";
  }

  if (VIDEO_ID_PATTERN.test(trimmed)) {
    return trimmed;
  }

  let url: URL;

  try {
    url = new URL(
      SCHEME_PATTERN.test(trimmed) ? trimmed : `https://${trimmed}`,
    );
  } catch {
    return "";
  }

  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  const isYoutubeHost =
    host === "youtube.com" ||
    host === "youtu.be" ||
    host.endsWith(".youtube.com");

  if (!isYoutubeHost) {
    return "";
  }

  if (host === "youtu.be") {
    const [videoId = ""] = url.pathname.split("/").filter(Boolean);

    return VIDEO_ID_PATTERN.test(videoId) ? videoId : "";
  }

  const queryId = getIdFromQuery(url.search);

  if (queryId !== "") {
    return queryId;
  }

  const [section, videoId = ""] = url.pathname.split("/").filter(Boolean);

  if (section === "embed" || section === "shorts" || section === "live") {
    return VIDEO_ID_PATTERN.test(videoId) ? videoId : "";
  }

  return "";
}

export function getYoutubeThumbnailUrl(videoId: string): string {
  if (videoId === "") {
    return "";
  }

  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

export function getYoutubeEmbedUrl(videoId: string): string {
  if (videoId === "") {
    return "";
  }

  return `https://www.youtube.com/embed/${videoId}?playsinline=1&rel=0&iv_load_policy=3&fs=0`;
}

function getIdFromQuery(search: string): string {
  const match = /(?:^|\?|&)v=([A-Za-z0-9_-]{11})(?:&|$)/.exec(search);

  return match ? match[1] : "";
}
