"use client";

import {
  Check,
  Image as ImageIcon,
  Link2,
  Loader2,
  Trash2,
  Video,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import {
  parseBandcampEmbedInput,
  resolveBandcampItem,
} from "@/features/home/helpers/bandcamp";
import {
  BANDCAMP_CARD_SIZES,
  LINK_CARD_SIZES,
  TEXT_CARD_SIZES,
  VIDEO_CARD_SIZES,
  type CardSize,
  type GridCard as GridCardModel,
} from "@/features/home/helpers/gridLayout";
import type {
  BandcampWidgetData,
  HomeWidget,
  LinkWidgetData,
  YoutubeWidgetData,
} from "@/features/home/helpers/widgets";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Separator } from "@/shared/components/ui/separator";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/shared/components/ui/toggle-group";

export const TEXT_TOOLBAR_WIDTH = 244;
export const LINK_TOOLBAR_WIDTH = 336;
export const VIDEO_TOOLBAR_WIDTH = 252;
export const BANDCAMP_TOOLBAR_WIDTH = 296;
export const TOOLBAR_HEIGHT = 48;

export type WidgetToolbarProps = {
  card: GridCardModel;
  widget: HomeWidget;
  x: number;
  y: number;
  width: number;
  onResize: (size: CardSize) => void;
  onChangeLink: (link: LinkWidgetData) => void;
  onChangeYoutube: (youtube: YoutubeWidgetData) => void;
  onChangeBandcamp: (bandcamp: BandcampWidgetData) => void;
  onPressLink: () => void;
  onPressImage: () => void;
  onPickVideo: () => void;
  onPressDelete: () => void;
};

export default function WidgetToolbar({
  card,
  widget,
  x,
  y,
  width,
  onResize,
  onChangeLink,
  onChangeYoutube,
  onChangeBandcamp,
  onPressLink,
  onPressImage,
  onPickVideo,
  onPressDelete,
}: WidgetToolbarProps) {
  const { t } = useTranslation();
  const [isEditingUrl, setIsEditingUrl] = useState(
    (widget.type === "youtube" && widget.url === "") ||
      (widget.type === "bandcamp" && widget.itemId === ""),
  );
  const [bandcampDraft, setBandcampDraft] = useState(
    widget.type === "bandcamp" ? widget.url : "",
  );
  const [isResolvingBandcamp, setIsResolvingBandcamp] = useState(false);
  const [hasBandcampError, setHasBandcampError] = useState(false);
  const cardSizes =
    widget.type === "link"
      ? LINK_CARD_SIZES
      : widget.type === "bandcamp"
        ? BANDCAMP_CARD_SIZES
        : widget.type === "video" || widget.type === "youtube"
          ? VIDEO_CARD_SIZES
          : TEXT_CARD_SIZES;
  const isLinkWidget = widget.type === "link";
  const isYoutubeWidget = widget.type === "youtube";
  const isBandcampWidget = widget.type === "bandcamp";
  const isIconOnlyLink = isLinkWidget && card.size === "1x1";
  const urlWidget =
    widget.type === "link" ||
    widget.type === "youtube" ||
    widget.type === "bandcamp"
      ? widget
      : null;
  const showsUrlEditor =
    isEditingUrl &&
    urlWidget !== null &&
    (urlWidget.type === "youtube" ||
      urlWidget.type === "bandcamp" ||
      isIconOnlyLink);

  const openUrlEditor = () => {
    if (widget.type === "bandcamp") {
      setBandcampDraft(widget.url);
      setHasBandcampError(false);
    }

    setIsEditingUrl(true);
  };

  const handleValidateBandcamp = async () => {
    if (widget.type !== "bandcamp" || isResolvingBandcamp) {
      return;
    }

    setHasBandcampError(false);

    const input = bandcampDraft.trim();

    if (input === "") {
      setHasBandcampError(true);
      return;
    }

    const embed = parseBandcampEmbedInput(input);

    if (embed) {
      onChangeBandcamp(embed);
      setIsEditingUrl(false);
      return;
    }

    setIsResolvingBandcamp(true);
    const resolved = await resolveBandcampItem(input);
    setIsResolvingBandcamp(false);

    if (!resolved) {
      if (widget.itemId === "") {
        onChangeBandcamp({ ...widget, url: input, itemId: "" });
      }

      setHasBandcampError(true);
      return;
    }

    onChangeBandcamp(resolved);
    setIsEditingUrl(false);
  };

  return (
    <div
      className="theme-toolbar absolute z-50 flex h-12 items-center gap-1 rounded-2xl border border-border bg-card px-2 shadow-lg"
      style={{ left: x, top: y, width }}
    >
      {showsUrlEditor && urlWidget ? (
        <div className="flex flex-1 items-center gap-2">
          <Input
            aria-invalid={
              urlWidget.type === "bandcamp" && hasBandcampError
                ? true
                : undefined
            }
            aria-label={t(
              urlWidget.type === "youtube"
                ? "home.youtubeWidgetUrlLabel"
                : urlWidget.type === "bandcamp"
                  ? "home.bandcampWidgetUrlLabel"
                  : "home.linkWidgetUrlLabel",
            )}
            autoCapitalize="off"
            autoCorrect="off"
            autoFocus
            className={`h-8 flex-1 border-0 bg-transparent px-0 text-xs shadow-none focus-visible:ring-0 ${
              urlWidget.type === "bandcamp" && hasBandcampError
                ? "text-destructive"
                : ""
            }`}
            disabled={urlWidget.type === "bandcamp" && isResolvingBandcamp}
            onChange={(event) => {
              if (urlWidget.type === "link") {
                onChangeLink({ ...urlWidget, url: event.target.value });
              } else if (urlWidget.type === "youtube") {
                onChangeYoutube({ ...urlWidget, url: event.target.value });
              } else {
                setBandcampDraft(event.target.value);
                setHasBandcampError(false);
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                if (urlWidget.type === "bandcamp") {
                  void handleValidateBandcamp();
                  return;
                }

                setIsEditingUrl(false);
              }
            }}
            placeholder={t(
              urlWidget.type === "youtube"
                ? "home.youtubeWidgetUrlPlaceholder"
                : urlWidget.type === "bandcamp"
                  ? "home.bandcampWidgetUrlPlaceholder"
                  : "home.linkWidgetUrlPlaceholder",
            )}
            spellCheck={false}
            type={urlWidget.type === "bandcamp" ? "text" : "url"}
            value={
              urlWidget.type === "bandcamp" ? bandcampDraft : urlWidget.url
            }
          />

          <Button
            aria-label={t("home.linkWidgetEditDone")}
            disabled={urlWidget.type === "bandcamp" && isResolvingBandcamp}
            onClick={() => {
              if (urlWidget.type === "bandcamp") {
                void handleValidateBandcamp();
                return;
              }

              setIsEditingUrl(false);
            }}
            size="icon-sm"
            type="button"
          >
            {urlWidget.type === "bandcamp" && isResolvingBandcamp ? (
              <Loader2 className="animate-spin" />
            ) : (
              <Check />
            )}
          </Button>
        </div>
      ) : (
        <>
          <ToggleGroup
            className="shrink-0"
            onValueChange={(values) => {
              const [next] = values;

              if (next) {
                onResize(next as CardSize);
              }
            }}
            size="sm"
            value={[card.size]}
            variant="outline"
          >
            {cardSizes.map((size) => {
              const sizeLabel = size.replace("x", " × ");

              return (
                <ToggleGroupItem
                  key={size}
                  aria-label={t("home.setWidgetSize", { size: sizeLabel })}
                  className="h-8 w-10 px-0 text-xs"
                  value={size}
                >
                  {size.replace("x", "×")}
                </ToggleGroupItem>
              );
            })}
          </ToggleGroup>

          {isLinkWidget ? (
            <>
              <Separator className="mx-1 h-6" orientation="vertical" />
              <div className="flex flex-1 items-center justify-end gap-1">
                <Button
                  aria-label={t("home.editLink")}
                  onClick={() => {
                    if (isIconOnlyLink) {
                      openUrlEditor();
                      return;
                    }

                    onPressLink();
                  }}
                  size="icon-sm"
                  type="button"
                  variant="ghost"
                >
                  <Link2 />
                </Button>

                <Button
                  aria-label={t("home.editLinkImage")}
                  onClick={onPressImage}
                  size="icon-sm"
                  type="button"
                  variant="ghost"
                >
                  <ImageIcon />
                </Button>
              </div>
            </>
          ) : null}

          {widget.type === "video" ? (
            <>
              <Separator className="mx-1 h-6" orientation="vertical" />
              <div className="flex flex-1 items-center justify-end gap-1">
                <Button
                  aria-label={
                    widget.uri === ""
                      ? t("home.videoWidgetPick")
                      : t("home.videoWidgetReplace")
                  }
                  onClick={onPickVideo}
                  size="icon-sm"
                  type="button"
                  variant="ghost"
                >
                  <Video />
                </Button>
              </div>
            </>
          ) : null}

          {isYoutubeWidget || isBandcampWidget ? (
            <>
              <Separator className="mx-1 h-6" orientation="vertical" />
              <div className="flex flex-1 items-center justify-end gap-1">
                <Button
                  aria-label={t("home.editLink")}
                  onClick={openUrlEditor}
                  size="icon-sm"
                  type="button"
                  variant="ghost"
                >
                  <Link2 />
                </Button>
              </div>
            </>
          ) : null}

          <Separator className="mx-1 h-6" orientation="vertical" />

          <Button
            aria-label={t("home.deleteWidget")}
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={onPressDelete}
            size="icon-sm"
            type="button"
            variant="ghost"
          >
            <Trash2 />
          </Button>
        </>
      )}
    </div>
  );
}
