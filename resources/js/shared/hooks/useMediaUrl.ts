"use client";

import { usePage } from "@inertiajs/react";

import { resolveMediaUri } from "@/lib/storage/mediaStore";

export type MediaUrl = {
  url: string;
  loading: boolean;
};

export default function useMediaUrl(uri: string | undefined): MediaUrl {
  const page = usePage();
  const mediaBaseUrl =
    (page.props as { mediaBaseUrl?: string }).mediaBaseUrl ?? "";

  if (!uri) {
    return { url: "", loading: false };
  }

  return { url: resolveMediaUri(uri, mediaBaseUrl), loading: false };
}
