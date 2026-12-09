"use client";

import { Loader2, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { getFaviconUrl } from "@/features/home/widgets/link/link";
import LinkIcon from "@/features/home/widgets/link/LinkIcon";
import type {
  LinkWidgetData,
  LinkWidgetImage,
} from "@/features/home/widgets/link/types";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import useMediaUrl from "@/shared/hooks/useMediaUrl";

const MIN_SCALE = 1;
const MAX_SCALE = 4;
const ZOOM_STEP = 0.5;
const CROP_MAX_SIZE = 300;
const CROP_MARGIN = 64;

type ImageSource = "favicon" | "custom";

type WebDrag = {
  pointerId: number;
  startX: number;
  startY: number;
  startOffsetX: number;
  startOffsetY: number;
};

export type LinkImageEditorProps = {
  url: string;
  label: string;
  image?: LinkWidgetImage;
  onCancel: () => void;
  onApply: (image?: LinkWidgetImage) => void;
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function getCropSize(): number {
  if (typeof window === "undefined") {
    return CROP_MAX_SIZE;
  }

  return Math.max(
    160,
    Math.min(
      window.innerWidth - CROP_MARGIN,
      window.innerHeight * 0.35,
      CROP_MAX_SIZE,
    ),
  );
}

export default function LinkImageEditor({
  url,
  label,
  image,
  onCancel,
  onApply,
}: LinkImageEditorProps) {
  const { t } = useTranslation();
  const [cropSize] = useState(getCropSize);
  const faviconUri = getFaviconUrl(url);
  const [source, setSource] = useState<ImageSource>(
    image ? "custom" : "favicon",
  );
  const [imageInput, setImageInput] = useState(image?.uri ?? "");
  const [activeUri, setActiveUri] = useState(image?.uri ?? "");
  const [imageError, setImageError] = useState(false);
  const [scale, setScale] = useState(image?.scale ?? 1);
  const [offset, setOffset] = useState({
    x: (image?.offsetX ?? 0) * cropSize,
    y: (image?.offsetY ?? 0) * cropSize,
  });
  const dragRef = useRef<WebDrag | null>(null);
  const { url: activeUrl, loading } = useMediaUrl(activeUri || undefined);

  const resetCrop = () => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  };

  const changeZoom = (delta: number) => {
    setScale((current) => {
      const nextScale = clamp(current + delta, MIN_SCALE, MAX_SCALE);
      const limit = (cropSize * (nextScale - 1)) / 2;

      setOffset((currentOffset) => ({
        x: clamp(currentOffset.x, -limit, limit),
        y: clamp(currentOffset.y, -limit, limit),
      }));

      return nextScale;
    });
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startOffsetX: offset.x,
      startOffsetY: offset.y,
    };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;

    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    event.preventDefault();

    const limit = (cropSize * (scale - 1)) / 2;

    setOffset({
      x: clamp(
        drag.startOffsetX + (event.clientX - drag.startX),
        -limit,
        limit,
      ),
      y: clamp(
        drag.startOffsetY + (event.clientY - drag.startY),
        -limit,
        limit,
      ),
    });
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const loadCustomImage = () => {
    const nextUri = imageInput.trim();

    if (nextUri === "") {
      return;
    }

    setImageError(false);
    setActiveUri(nextUri);
    resetCrop();
  };

  const hasPendingImage = imageInput.trim() !== activeUri;
  const canApply =
    source === "favicon" ||
    (activeUri !== "" && !imageError && !hasPendingImage);
  const faviconWidget: LinkWidgetData = { type: "link", url, label };
  const showCrop = source === "custom" && activeUri !== "" && !imageError;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          onCancel();
        }
      }}
    >
      <DialogContent
        className="max-h-[90dvh] overflow-y-auto sm:max-w-md"
        showCloseButton={false}
      >
        <DialogHeader>
          <DialogTitle>{t("home.widgets.link.image.editorTitle")}</DialogTitle>
          <DialogDescription className="truncate">
            {label === "" ? t("home.widgets.link.image.sourceCustom") : label}
          </DialogDescription>
        </DialogHeader>

        <div className="flex rounded-xl bg-muted p-1">
          <Button
            aria-pressed={source === "favicon"}
            className="h-9 flex-1"
            onClick={() => setSource("favicon")}
            type="button"
            variant={source === "favicon" ? "secondary" : "ghost"}
          >
            {t("home.widgets.link.image.sourceFavicon")}
          </Button>
          <Button
            aria-pressed={source === "custom"}
            className="h-9 flex-1"
            onClick={() => setSource("custom")}
            type="button"
            variant={source === "custom" ? "secondary" : "ghost"}
          >
            {t("home.widgets.link.image.sourceCustom")}
          </Button>
        </div>

        {source === "favicon" ? (
          <div className="flex flex-col items-center gap-3 py-2">
            <LinkIcon size={96} widget={faviconWidget} />
            <p className="text-center text-xs text-muted-foreground">
              {faviconUri === ""
                ? t("home.widgets.link.image.noFavicon")
                : t("home.widgets.link.image.faviconHint")}
            </p>
          </div>
        ) : (
          <div className="flex w-full flex-col gap-3">
            <div className="flex items-center gap-2">
              <Input
                aria-label={t("home.widgets.link.image.urlLabel")}
                autoCapitalize="off"
                autoCorrect="off"
                className="h-10 flex-1"
                onChange={(event) => setImageInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    loadCustomImage();
                  }
                }}
                placeholder={t("home.widgets.link.image.urlPlaceholder")}
                spellCheck={false}
                type="url"
                value={imageInput}
              />
              <Button
                disabled={imageInput.trim() === ""}
                onClick={loadCustomImage}
                type="button"
                variant="secondary"
              >
                {t("home.widgets.link.image.load")}
              </Button>
            </div>

            {showCrop ? (
              <div className="flex w-full flex-col items-center gap-2">
                <p className="w-full text-xs text-muted-foreground">
                  {t("home.imageCropHint")}
                </p>

                <div
                  className="relative touch-none select-none overflow-hidden rounded-3xl bg-black"
                  onPointerCancel={handlePointerUp}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onWheel={(event) => changeZoom(event.deltaY > 0 ? -0.2 : 0.2)}
                  style={{ width: cropSize, height: cropSize }}
                >
                  {loading ? (
                    <div className="flex h-full w-full items-center justify-center">
                      <Loader2 className="size-6 animate-spin text-white" />
                    </div>
                  ) : (
                    <img
                      alt=""
                      className="absolute left-1/2 top-1/2 max-w-none object-cover"
                      draggable={false}
                      onError={() => setImageError(true)}
                      onLoad={() => setImageError(false)}
                      src={activeUrl}
                      style={{
                        width: cropSize,
                        height: cropSize,
                        transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px)) scale(${scale})`,
                      }}
                    />
                  )}

                  <span className="pointer-events-none absolute inset-0">
                    <span className="absolute bottom-0 left-1/3 top-0 w-px bg-white/30" />
                    <span className="absolute bottom-0 right-1/3 top-0 w-px bg-white/30" />
                    <span className="absolute left-0 right-0 top-1/3 h-px bg-white/30" />
                    <span className="absolute bottom-1/3 left-0 right-0 h-px bg-white/30" />
                    <span className="absolute inset-0 rounded-3xl border border-white/50" />
                  </span>

                  <div className="absolute bottom-2 left-0 right-0 flex justify-center">
                    <div className="flex items-center gap-1 rounded-full bg-black/60 px-2 py-1">
                      <Button
                        aria-label={t("home.imageReset")}
                        className="text-white hover:bg-white/20"
                        onClick={resetCrop}
                        size="icon-sm"
                        type="button"
                        variant="ghost"
                      >
                        <RotateCcw />
                      </Button>
                      <Button
                        aria-label={t("home.imageZoomOut")}
                        className="text-white hover:bg-white/20"
                        onClick={() => changeZoom(-ZOOM_STEP)}
                        size="icon-sm"
                        type="button"
                        variant="ghost"
                      >
                        <ZoomOut />
                      </Button>
                      <Button
                        aria-label={t("home.imageZoomIn")}
                        className="text-white hover:bg-white/20"
                        onClick={() => changeZoom(ZOOM_STEP)}
                        size="icon-sm"
                        type="button"
                        variant="ghost"
                      >
                        <ZoomIn />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div
                className="flex items-center justify-center self-center rounded-3xl bg-muted"
                style={{ width: cropSize, height: cropSize }}
              >
                <p className="px-6 text-center text-xs text-muted-foreground">
                  {imageError
                    ? t("home.imageLoadError")
                    : t("home.widgets.link.image.empty")}
                </p>
              </div>
            )}
          </div>
        )}

        <DialogFooter>
          <Button onClick={onCancel} type="button" variant="outline">
            {t("home.imageCancel")}
          </Button>
          <Button
            disabled={!canApply}
            onClick={() => {
              if (!canApply) {
                return;
              }

              if (source === "favicon") {
                onApply(undefined);
                return;
              }

              onApply({
                uri: activeUri,
                scale: clamp(scale, MIN_SCALE, MAX_SCALE),
                offsetX: offset.x / cropSize,
                offsetY: offset.y / cropSize,
              });
            }}
            type="button"
          >
            {t("home.imageApply")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
