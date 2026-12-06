"use client";

import { useEffect, useState } from "react";

import { isMediaRef, loadMediaUrl } from "@/lib/storage/mediaStore";

export type MediaUrl = {
  url: string;
  loading: boolean;
};

type ResolvedMedia = {
  uri: string;
  url: string;
};

export default function useMediaUrl(uri: string | undefined): MediaUrl {
  const isRef = Boolean(uri && isMediaRef(uri));
  const [resolved, setResolved] = useState<ResolvedMedia | null>(null);

  useEffect(() => {
    if (!uri || !isRef) {
      return;
    }

    let active = true;
    let objectUrl: string | null = null;

    void loadMediaUrl(uri).then((nextUrl) => {
      if (!active) {
        if (nextUrl?.startsWith("blob:")) {
          URL.revokeObjectURL(nextUrl);
        }
        return;
      }

      objectUrl = nextUrl;
      setResolved({ uri, url: nextUrl ?? "" });
    });

    return () => {
      active = false;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [isRef, uri]);

  if (!uri) {
    return { url: "", loading: false };
  }

  if (!isRef) {
    return { url: uri, loading: false };
  }

  if (resolved?.uri === uri) {
    return { url: resolved.url, loading: false };
  }

  return { url: "", loading: true };
}
