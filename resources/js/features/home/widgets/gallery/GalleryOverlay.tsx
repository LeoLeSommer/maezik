"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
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

function GalleryThumb({ uri }: { uri: string }) {
  const { url, loading } = useMediaUrl(uri);

  if (loading || url === "") {
    return <Skeleton className="h-full w-full rounded-none" />;
  }

  return <img alt="" className="h-full w-full object-cover" src={url} />;
}

export default function GalleryOverlay({
  widget,
  onChange,
  onClose,
}: WidgetOverlayProps<GalleryWidgetData>) {
  const { t } = useTranslation();
  const images = widget.images;
  const isFull = images.length >= GALLERY_MAX_IMAGES;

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
        className="max-h-[90dvh] overflow-y-auto sm:max-w-md"
        showCloseButton={false}
      >
        <DialogHeader>
          <DialogTitle>{t("home.widgets.gallery.editorTitle")}</DialogTitle>
          <DialogDescription>
            {t("home.widgets.gallery.editorDescription")}
          </DialogDescription>
        </DialogHeader>

        {images.length === 0 ? (
          <p className="py-6 text-center text-xs text-muted-foreground">
            {t("home.widgets.gallery.emptyHint")}
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {images.map((uri, index) => (
              <li
                className="flex items-center gap-2 rounded-xl bg-muted p-2"
                key={`${uri}-${index}`}
              >
                <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-background">
                  <GalleryThumb uri={uri} />
                </span>
                <div className="flex flex-1 items-center justify-end gap-1">
                  <Button
                    aria-label={t("home.widgets.gallery.moveImageUp")}
                    disabled={index === 0}
                    onClick={() => handleMove(index, index - 1)}
                    size="icon-sm"
                    type="button"
                    variant="ghost"
                  >
                    <ArrowUp />
                  </Button>
                  <Button
                    aria-label={t("home.widgets.gallery.moveImageDown")}
                    disabled={index === images.length - 1}
                    onClick={() => handleMove(index, index + 1)}
                    size="icon-sm"
                    type="button"
                    variant="ghost"
                  >
                    <ArrowDown />
                  </Button>
                  <Button
                    aria-label={t("home.widgets.gallery.removeImage")}
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => handleRemove(index)}
                    size="icon-sm"
                    type="button"
                    variant="ghost"
                  >
                    <Trash2 />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <Button
          disabled={isFull}
          onClick={() => void handleAdd()}
          type="button"
          variant="outline"
        >
          <Plus />
          {t("home.widgets.gallery.addImages")}
        </Button>

        <DialogFooter>
          <Button onClick={onClose} type="button">
            {t("home.widgets.gallery.done")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
