"use client";

import {
  ArrowLeft,
  ArrowRight,
  GripVertical,
  Plus,
  Trash2,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useTranslation } from "react-i18next";

import {
  appendGalleryImages,
  GALLERY_MAX_IMAGES,
  moveGalleryImage,
} from "@/features/home/widgets/gallery/carousel";
import { pickGalleryImagesAsync } from "@/features/home/widgets/gallery/picker";
import type { GalleryWidgetData } from "@/features/home/widgets/gallery/types";
import type { WidgetOverlayProps } from "@/features/home/widgets/definition";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Skeleton } from "@/shared/components/ui/skeleton";
import useMediaUrl from "@/shared/hooks/useMediaUrl";

type GalleryDrag = {
  pointerId: number;
  from: number;
  to: number;
};

function GalleryThumb({ uri }: { uri: string }) {
  const { url, loading } = useMediaUrl(uri);

  if (loading || url === "") {
    return <Skeleton className="h-full w-full rounded-none" />;
  }

  return <img alt="" className="h-full w-full object-cover" src={url} />;
}

function indexAtPoint(x: number, y: number): number | null {
  if (typeof document === "undefined") {
    return null;
  }

  const item = document
    .elementFromPoint(x, y)
    ?.closest<HTMLElement>("[data-gallery-index]");
  const value = Number(item?.dataset.galleryIndex);

  return Number.isInteger(value) ? value : null;
}

export default function GalleryOverlay({
  widget,
  onChange,
  onClose,
}: WidgetOverlayProps<GalleryWidgetData>) {
  const { t } = useTranslation();
  const images = widget.images;
  const isFull = images.length >= GALLERY_MAX_IMAGES;
  const stripRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<GalleryDrag | null>(null);
  const [drag, setDrag] = useState<{ from: number; to: number } | null>(null);
  const previousCountRef = useRef(images.length);

  useEffect(() => {
    if (images.length > previousCountRef.current) {
      const lastIndex = images.length - 1;
      const target = stripRef.current?.querySelector<HTMLElement>(
        `[data-gallery-index="${lastIndex}"]`,
      );

      target?.scrollIntoView?.({
        behavior: "smooth",
        block: "nearest",
        inline: "end",
      });
    }

    previousCountRef.current = images.length;
  }, [images.length]);

  const handleAdd = async () => {
    try {
      const picked = await pickGalleryImagesAsync();
      const next = appendGalleryImages(widget.images, picked);

      if (next !== widget.images) {
        onChange({ ...widget, images: next });
      }
    } catch {
      // Keep the current images when the picker cannot open.
    }
  };

  const handleRemove = (index: number) => {
    onChange({
      ...widget,
      images: widget.images.filter((_, imageIndex) => imageIndex !== index),
    });
  };

  const handleMove = (from: number, to: number) => {
    const next = moveGalleryImage(widget.images, from, to);

    if (next !== widget.images) {
      onChange({ ...widget, images: next });
    }
  };

  const handleDragStart = (
    event: ReactPointerEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { pointerId: event.pointerId, from: index, to: index };
    setDrag({ from: index, to: index });
  };

  const handleDragMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const current = dragRef.current;

    if (!current || current.pointerId !== event.pointerId) {
      return;
    }

    const target = indexAtPoint(event.clientX, event.clientY);

    if (target === null || target === current.to) {
      return;
    }

    current.to = target;
    setDrag({ from: current.from, to: current.to });
  };

  const handleDragEnd = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const current = dragRef.current;

    if (!current || current.pointerId !== event.pointerId) {
      return;
    }

    dragRef.current = null;
    setDrag(null);

    if (current.to !== current.from) {
      handleMove(current.from, current.to);
    }
  };

  const handleDragCancel = () => {
    dragRef.current = null;
    setDrag(null);
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent
        className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl"
        showCloseButton={false}
      >
        <DialogHeader>
          <DialogTitle>{t("home.widgets.gallery.editorTitle")}</DialogTitle>
          <DialogDescription>
            {t("home.widgets.gallery.editorDescription")}
          </DialogDescription>
        </DialogHeader>

        <div className="relative">
          <div
            className="overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            ref={stripRef}
          >
            {images.length === 0 ? (
              <p className="flex min-h-44 items-center justify-center px-3 text-center text-xs text-muted-foreground">
                {t("home.widgets.gallery.emptyHint")}
              </p>
            ) : (
              <ul className="flex w-max gap-3 pr-20">
                {images.map((uri, index) => {
                  const isDragging = drag?.from === index;
                  const isDropTarget = drag !== null && drag.to === index;

                  return (
                    <li
                      className={`relative aspect-square w-40 shrink-0 overflow-hidden rounded-2xl bg-muted ring-2 transition sm:w-44 ${
                        isDropTarget
                          ? "ring-primary"
                          : isDragging
                            ? "opacity-70 ring-primary/40"
                            : "ring-transparent"
                      }`}
                      data-gallery-index={index}
                      key={`${uri}-${index}`}
                    >
                      <GalleryThumb uri={uri} />
                      <span className="absolute left-2 top-2 flex min-w-6 items-center justify-center rounded-full bg-black/55 px-2 py-0.5 text-xs font-semibold text-white">
                        {index + 1}
                      </span>
                      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-gradient-to-t from-black/75 via-black/45 to-transparent p-1.5">
                        <button
                          aria-label={t("home.widgets.gallery.dragImage")}
                          className="flex size-8 cursor-grab touch-none items-center justify-center rounded-lg bg-black/40 text-white transition hover:bg-black/60 active:cursor-grabbing"
                          onPointerCancel={handleDragCancel}
                          onPointerDown={(event) =>
                            handleDragStart(event, index)
                          }
                          onPointerMove={handleDragMove}
                          onPointerUp={handleDragEnd}
                          type="button"
                        >
                          <GripVertical className="size-4" />
                        </button>
                        <div className="flex items-center gap-0.5">
                          <Button
                            aria-label={t("home.widgets.gallery.moveImageLeft")}
                            className="text-white hover:bg-black/50 hover:text-white"
                            disabled={index === 0}
                            onClick={() => handleMove(index, index - 1)}
                            size="icon-sm"
                            type="button"
                            variant="ghost"
                          >
                            <ArrowLeft />
                          </Button>
                          <Button
                            aria-label={t(
                              "home.widgets.gallery.moveImageRight",
                            )}
                            className="text-white hover:bg-black/50 hover:text-white"
                            disabled={index === images.length - 1}
                            onClick={() => handleMove(index, index + 1)}
                            size="icon-sm"
                            type="button"
                            variant="ghost"
                          >
                            <ArrowRight />
                          </Button>
                          <Button
                            aria-label={t("home.widgets.gallery.removeImage")}
                            className="text-white hover:bg-black/50 hover:text-white"
                            onClick={() => handleRemove(index)}
                            size="icon-sm"
                            type="button"
                            variant="ghost"
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <button
            aria-label={t("home.widgets.gallery.addImages")}
            className="absolute right-1 top-1/2 flex size-16 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 border-dashed border-primary/25 bg-popover shadow-md transition hover:border-primary/40 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
            disabled={isFull}
            onClick={() => void handleAdd()}
            type="button"
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Plus className="size-7" strokeWidth={1.5} />
            </span>
          </button>
        </div>

        <DialogFooter>
          <Button onClick={onClose} type="button">
            {t("home.widgets.gallery.done")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
