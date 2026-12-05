import { useEffect, useState } from "react";
import { Image, Text, View } from "react-native";

import {
  getFaviconUrl,
  getLinkMonogram,
  getSiteIconUrl,
} from "@/features/home/helpers/linkWidget";
import type { LinkWidgetData } from "@/features/home/helpers/widgets";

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
  const sources = [customUri, faviconUri, siteIconUri].filter(
    (uri, index, all) => uri !== "" && all.indexOf(uri) === index,
  );
  const source = sources.find((uri) => !failedUris.includes(uri)) ?? null;
  const isCustom = customUri !== "" && source === customUri;
  const isEmpty =
    source === null && widget.image === undefined && widget.url.trim() === "";

  const handleError = (uri: string) => {
    setFailedUris((current) =>
      current.includes(uri) ? current : [...current, uri],
    );
  };

  if (isEmpty) {
    return (
      <View
        accessible={false}
        aria-hidden
        className="items-center justify-center border border-dashed border-border bg-muted"
        style={{ width: size, height: size, borderRadius }}
      >
        <Text
          className="font-semibold text-muted-foreground"
          style={{ fontSize: size * 0.36 }}
        >
          ↗
        </Text>
      </View>
    );
  }

  if (source === null) {
    return (
      <View
        accessible={false}
        aria-hidden
        className="items-center justify-center bg-secondary"
        style={{ width: size, height: size, borderRadius }}
      >
        <Text
          className="font-bold text-secondary-foreground"
          style={{ fontSize: size * 0.36 }}
        >
          {getLinkMonogram(widget)}
        </Text>
      </View>
    );
  }

  if (isCustom && widget.image) {
    return (
      <View
        accessible={false}
        aria-hidden
        className="overflow-hidden bg-muted"
        style={{ width: size, height: size, borderRadius }}
      >
        <Image
          onError={() => handleError(source)}
          resizeMode="cover"
          source={{ uri: source }}
          style={{
            width: size,
            height: size,
            transform: [
              { scale: widget.image.scale },
              { translateX: widget.image.offsetX * size },
              { translateY: widget.image.offsetY * size },
            ],
          }}
        />
      </View>
    );
  }

  if (fill) {
    return (
      <View
        accessible={false}
        aria-hidden
        className="overflow-hidden bg-muted"
        style={{ width: size, height: size, borderRadius }}
      >
        <Image
          onError={() => handleError(source)}
          resizeMode="cover"
          source={{ uri: source }}
          style={{ width: size, height: size }}
        />
      </View>
    );
  }

  return (
    <View
      accessible={false}
      aria-hidden
      className="items-center justify-center border border-border bg-muted"
      style={{ width: size, height: size, borderRadius }}
    >
      <Image
        onError={() => handleError(source)}
        resizeMode="contain"
        source={{ uri: source }}
        style={{ width: size * 0.9, height: size * 0.9 }}
      />
    </View>
  );
}
