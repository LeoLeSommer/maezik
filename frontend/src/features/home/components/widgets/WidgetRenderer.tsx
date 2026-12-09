"use client";

import type { CardSize } from "@/features/home/helpers/gridLayout";
import type {
  HomeWidget,
  LinkWidgetData,
} from "@/features/home/helpers/widgets";

import BandcampWidget from "./BandcampWidget";
import LinkWidget from "./LinkWidget";
import TextWidget from "./TextWidget";
import VideoWidget from "./VideoWidget";
import YoutubeWidget from "./YoutubeWidget";

export type WidgetRendererProps = {
  widget: HomeWidget;
  size: CardSize;
  editing: boolean;
  onChangeText: (text: string) => void;
  onChangeLink: (link: LinkWidgetData) => void;
  onFocusWidget?: () => void;
  onFittedFontSize?: (fontSize: number) => void;
  onPressImage?: () => void;
  focusUrlRequest?: number;
  initialFontSize?: number;
  accessibilityLabel: string;
  placeholder: string;
  contentWidth?: number;
  contentHeight?: number;
};

export default function WidgetRenderer({
  widget,
  size,
  editing,
  onChangeText,
  onChangeLink,
  onFocusWidget,
  onFittedFontSize,
  onPressImage,
  focusUrlRequest,
  initialFontSize,
  accessibilityLabel,
  placeholder,
  contentWidth,
  contentHeight,
}: WidgetRendererProps) {
  switch (widget.type) {
    case "text":
      return (
        <TextWidget
          accessibilityLabel={accessibilityLabel}
          editing={editing}
          initialFontSize={initialFontSize}
          onChangeText={onChangeText}
          onFittedFontSize={onFittedFontSize}
          onFocus={onFocusWidget}
          placeholder={placeholder}
          text={widget.text}
        />
      );
    case "link":
      return (
        <LinkWidget
          contentHeight={contentHeight}
          contentWidth={contentWidth}
          editing={editing}
          focusUrlRequest={focusUrlRequest}
          onChangeLink={onChangeLink}
          onFocus={onFocusWidget}
          onPressImage={onPressImage}
          size={size}
          widget={widget}
        />
      );
    case "video":
      return <VideoWidget key={widget.uri} editing={editing} widget={widget} />;
    case "youtube":
      return <YoutubeWidget editing={editing} widget={widget} />;
    case "bandcamp":
      return (
        <BandcampWidget
          editing={editing}
          key={`${widget.itemType}-${widget.itemId}`}
          size={size}
          widget={widget}
        />
      );
  }
}
