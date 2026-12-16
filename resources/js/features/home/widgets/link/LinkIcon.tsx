"use client";

import { useEffect, useState } from "react";
import { SocialIcon } from "react-social-icons";

import { getLinkBrand } from "@/features/home/widgets/link/brandIcons";
import {
  getFaviconUrl,
  getLinkMonogram,
  getSiteIconUrl,
} from "@/features/home/widgets/link/link";
import type { LinkWidgetData } from "@/features/home/widgets/link/types";
import useMediaUrl from "@/shared/hooks/useMediaUrl";

const FAVICON_DEBOUNCE_MS = 500;

export type LinkIconProps = {
  widget: LinkWidgetData;
  size?: number;
  fill?: boolean;
};

export default function LinkIcon({
  widget,
  size = 44,
  fill = false,
}: LinkIconProps) {
  const [failedUris, setFailedUris] = useState<string[]>([]);
  const [faviconUrl, setFaviconUrl] = useState(widget.url);
  const customUri = widget.image?.uri.trim() ?? "";
  const { url: customUrl } = useMediaUrl(customUri || undefined);
  const faviconUri = getFaviconUrl(faviconUrl);
  const siteIconUri = getSiteIconUrl(faviconUrl);
  const borderRadius = fill ? 0 : Math.min(28, Math.max(10, size * 0.22));

  useEffect(() => {
    const timer = setTimeout(
      () => setFaviconUrl(widget.url),
      FAVICON_DEBOUNCE_MS,
    );

    return () => clearTimeout(timer);
  }, [widget.url]);

  const sources = [customUrl, faviconUri, siteIconUri].filter(
    (uri, index, all) => uri !== "" && all.indexOf(uri) === index,
  );
  const source = sources.find((uri) => !failedUris.includes(uri)) ?? null;
  const isCustom = customUrl !== "" && source === customUrl;
  const brand = getLinkBrand(widget.url);
  const isEmpty =
    source === null && widget.image === undefined && widget.url.trim() === "";

  const handleError = (uri: string) => {
    setFailedUris((current) =>
      current.includes(uri) ? current : [...current, uri],
    );
  };

  const frameClassName = fill ? "" : "theme-icon";

  if (isEmpty) {
    return (
      <span
        aria-hidden
        className={`${frameClassName} flex items-center justify-center border border-dashed border-border bg-muted text-muted-foreground`}
        style={{ width: size, height: size, borderRadius }}
      >
        <span className="font-semibold" style={{ fontSize: size * 0.36 }}>
          ↗
        </span>
      </span>
    );
  }

  if (source === null) {
    return (
      <span
        aria-hidden
        className={`${frameClassName} flex items-center justify-center bg-secondary text-secondary-foreground`}
        style={{ width: size, height: size, borderRadius }}
      >
        <span className="font-bold" style={{ fontSize: size * 0.36 }}>
          {getLinkMonogram(widget)}
        </span>
      </span>
    );
  }

  if (isCustom && widget.image) {
    return (
      <span
        aria-hidden
        className={`${frameClassName} inline-flex overflow-hidden bg-muted`}
        style={{ width: size, height: size, borderRadius }}
      >
        <img
          alt=""
          className="object-cover"
          draggable={false}
          onError={() => handleError(source)}
          src={source}
          style={{
            width: size,
            height: size,
            transform: `translate(${widget.image.offsetX * size}px, ${widget.image.offsetY * size}px) scale(${widget.image.scale})`,
          }}
        />
      </span>
    );
  }

  if (brand !== null) {
    const glyphSize = fill ? size * 0.82 : size * 0.9;

    return (
      <span
        aria-hidden
        className={`flex items-center justify-center bg-muted text-foreground ${
          fill ? "" : "theme-icon border border-border"
        }`}
        style={{ width: size, height: size, borderRadius }}
      >
        <SocialIcon
          as="span"
          bgColor="transparent"
          borderRadius="0"
          fgColor="currentColor"
          network={brand}
          style={{ height: glyphSize, width: glyphSize }}
        />
      </span>
    );
  }

  if (fill) {
    return (
      <span
        aria-hidden
        className="overflow-hidden bg-muted"
        style={{ width: size, height: size, borderRadius }}
      >
        <img
          alt=""
          className="h-full w-full object-cover"
          draggable={false}
          onError={() => handleError(source)}
          src={source}
        />
      </span>
    );
  }

  return (
    <span
      aria-hidden
      className={`${frameClassName} flex items-center justify-center border border-border bg-muted overflow-hidden`}
      style={{ width: size, height: size, borderRadius }}
    >
      <img
        alt=""
        className="object-contain"
        draggable={false}
        onError={() => handleError(source)}
        src={source}
        style={{ width: size, height: size }}
      />
    </span>
  );
}
