"use client";

import { Loader2, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import type { ProfileAvatar } from "@/features/home/helpers/profile";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import useMediaUrl from "@/shared/hooks/useMediaUrl";

const MIN_SCALE = 1;
const MAX_SCALE = 4;
const ZOOM_STEP = 0.5;
const CROP_MIN_SIZE = 160;
const CROP_MAX_SIZE = 300;
const CROP_MARGIN = 64;

type WebDrag = {
  pointerId: number;
  startX: number;
  startY: number;
  startOffsetX: number;
  startOffsetY: number;
};

export type ProfileAvatarEditorProps = {
  uri: string;
  onCancel: () => void;
  onApply: (avatar: ProfileAvatar) => void;
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function getPanLimit(
  baseSize: number,
  cropSize: number,
  scale: number,
): number {
  return Math.max(0, (baseSize * scale - cropSize) / 2);
}

function getCropSize(): number {
  if (typeof window === "undefined") {
    return CROP_MAX_SIZE;
  }

  return Math.max(
    CROP_MIN_SIZE,
    Math.min(
      window.innerWidth - CROP_MARGIN,
      window.innerHeight * 0.35,
      CROP_MAX_SIZE,
    ),
  );
}

export default function ProfileAvatarEditor({
  uri,
  onCancel,
  onApply,
}: ProfileAvatarEditorProps) {
  const { t } = useTranslation();
  const [cropSize] = useState(getCropSize);
  const { url, loading } = useMediaUrl(uri);
  const [imageError, setImageError] = useState(false);
  const [imageSize, setImageSize] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef<WebDrag | null>(null);

  useEffect(() => {
    if (!url) {
      return;
    }

    let active = true;
    const image = new Image();

    image.onload = () => {
      if (active && image.naturalWidth > 0 && image.naturalHeight > 0) {
        setImageSize({
          width: image.naturalWidth,
          height: image.naturalHeight,
        });
      }
    };
    image.onerror = () => {
      if (active) {
        setImageError(true);
      }
    };
    image.src = url;

    return () => {
      active = false;
      image.onload = null;
      image.onerror = null;
    };
  }, [url]);

  const coverScale = imageSize
    ? Math.max(cropSize / imageSize.width, cropSize / imageSize.height)
    : 1;
  const displayWidth = imageSize ? imageSize.width * coverScale : cropSize;
  const displayHeight = imageSize ? imageSize.height * coverScale : cropSize;

  const resetCrop = () => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  };

  const changeZoom = (delta: number) => {
    setScale((current) => {
      const nextScale = clamp(current + delta, MIN_SCALE, MAX_SCALE);
      const limitX = getPanLimit(displayWidth, cropSize, nextScale);
      const limitY = getPanLimit(displayHeight, cropSize, nextScale);

      setOffset((currentOffset) => ({
        x: clamp(currentOffset.x, -limitX, limitX),
        y: clamp(currentOffset.y, -limitY, limitY),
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

    const limitX = getPanLimit(displayWidth, cropSize, scale);
    const limitY = getPanLimit(displayHeight, cropSize, scale);

    setOffset({
      x: clamp(
        drag.startOffsetX + (event.clientX - drag.startX),
        -limitX,
        limitX,
      ),
      y: clamp(
        drag.startOffsetY + (event.clientY - drag.startY),
        -limitY,
        limitY,
      ),
    });
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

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
          <DialogTitle>{t("home.profileAvatarLabel")}</DialogTitle>
          <DialogDescription>{t("home.imageCropHint")}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-3 py-2">
          <div
            className="relative touch-none select-none overflow-hidden rounded-full bg-muted"
            onPointerCancel={handlePointerUp}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onWheel={(event) => changeZoom(event.deltaY > 0 ? -0.2 : 0.2)}
            style={{ width: cropSize, height: cropSize }}
          >
            {loading || !url ? (
              <div className="flex h-full w-full items-center justify-center">
                <Loader2 className="size-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <img
                alt=""
                className="absolute max-w-none object-cover"
                draggable={false}
                onError={() => setImageError(true)}
                src={url}
                style={{
                  left: (cropSize - displayWidth) / 2,
                  top: (cropSize - displayHeight) / 2,
                  width: displayWidth,
                  height: displayHeight,
                  transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
                }}
              />
            )}

            <span className="pointer-events-none absolute inset-0 rounded-full border-4 border-white/70" />

            {imageError ? (
              <span className="absolute inset-0 flex items-center justify-center bg-muted px-6 text-center text-xs text-muted-foreground">
                {t("home.imageLoadError")}
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-1 rounded-full bg-muted px-2 py-1">
            <Button
              aria-label={t("home.imageReset")}
              onClick={resetCrop}
              size="icon-sm"
              type="button"
              variant="ghost"
            >
              <RotateCcw />
            </Button>
            <Button
              aria-label={t("home.imageZoomOut")}
              onClick={() => changeZoom(-ZOOM_STEP)}
              size="icon-sm"
              type="button"
              variant="ghost"
            >
              <ZoomOut />
            </Button>
            <Button
              aria-label={t("home.imageZoomIn")}
              onClick={() => changeZoom(ZOOM_STEP)}
              size="icon-sm"
              type="button"
              variant="ghost"
            >
              <ZoomIn />
            </Button>
          </div>

          <p className="text-center text-xs text-muted-foreground">
            {t("home.imageCropHint")}
          </p>
        </div>

        <DialogFooter>
          <Button onClick={onCancel} type="button" variant="outline">
            {t("home.imageCancel")}
          </Button>
          <Button
            disabled={imageError || !url}
            onClick={() => {
              if (imageError) {
                return;
              }

              const nextScale = clamp(scale, MIN_SCALE, MAX_SCALE);
              const limitX = getPanLimit(displayWidth, cropSize, nextScale);
              const limitY = getPanLimit(displayHeight, cropSize, nextScale);

              onApply({
                uri,
                scale: nextScale,
                offsetX: clamp(offset.x, -limitX, limitX) / cropSize,
                offsetY: clamp(offset.y, -limitY, limitY) / cropSize,
                aspectRatio: imageSize ? imageSize.width / imageSize.height : 1,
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
