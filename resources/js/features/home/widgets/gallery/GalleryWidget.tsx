"use client";

import { cn } from "cn";
import {
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Images,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { useTranslation } from "react-i18next";

import {
  normalizeGalleryIndex,
  stepGalleryIndex,
} from "@/features/home/widgets/gallery/carousel";
import type { GalleryWidgetData } from "@/features/home/widgets/gallery/types";
import type { WidgetBodyProps } from "@/features/home/widgets/definition";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Skeleton } from "@/shared/components/ui/skeleton";
import useMediaUrl from "@/shared/hooks/useMediaUrl";
import useReducedMotion from "@/shared/hooks/useReducedMotion";

export type GalleryWidgetProps = WidgetBodyProps<GalleryWidgetData>;

const SLIDE_DURATION_MS = 320;

type SwipeStart = {
  pointerId: number;
  x: number;
  y: number;
};

type GallerySlide = {
  from: number;
  direction: 1 | -1;
};

function GalleryImage({
  uri,
  alt,
  className,
  skeletonClassName = "h-full w-full rounded-none",
}: {
  uri: string;
  alt: string;
  className: string;
  skeletonClassName?: string;
}) {
  const { url, loading } = useMediaUrl(uri);

  if (loading || url === "") {
    return <Skeleton className={skeletonClassName} />;
  }

  return <img alt={alt} className={className} draggable={false} src={url} />;
}

function GallerySlides({
  images,
  index,
  slide,
  fade,
  alt,
  className,
  imageClassName,
  skeletonClassName,
}: {
  images: string[];
  index: number;
  slide: GallerySlide | null;
  fade?: boolean;
  alt: string;
  className: string;
  imageClassName: string;
  skeletonClassName: string;
}) {
  const uri = images[index] ?? "";
  const outgoingUri = slide ? (images[slide.from] ?? "") : "";
  const duration = { animationDuration: `${SLIDE_DURATION_MS}ms` };

  return (
    <div className={cn("relative overflow-hidden", className)}>
      {slide && outgoingUri !== "" ? (
        <span
          className={cn(
            "pointer-events-none absolute inset-0 flex items-center justify-center animate__animated",
            fade
              ? "animate__fadeOut"
              : slide.direction > 0
                ? "animate__slideOutLeft"
                : "animate__slideOutRight",
          )}
          style={duration}
        >
          <GalleryImage
            alt=""
            className={imageClassName}
            skeletonClassName={skeletonClassName}
            uri={outgoingUri}
          />
        </span>
      ) : null}
      <span
        className={cn(
          "absolute inset-0 flex items-center justify-center",
          slide && "animate__animated",
          slide &&
            (fade
              ? "animate__fadeIn"
              : slide.direction > 0
                ? "animate__slideInRight"
                : "animate__slideInLeft"),
        )}
        key={index}
        style={slide ? duration : undefined}
      >
        <GalleryImage
          alt={alt}
          className={imageClassName}
          skeletonClassName={skeletonClassName}
          uri={uri}
        />
      </span>
    </div>
  );
}

export default function GalleryWidget({
  widget,
  size,
  editing,
  onFocus,
  onOpenOverlay,
}: GalleryWidgetProps) {
  const { t } = useTranslation();
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [slide, setSlide] = useState<GallerySlide | null>(null);
  const slideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const swipeRef = useRef<SwipeStart | null>(null);
  const swipedRef = useRef(false);
  const count = widget.images.length;
  const safeIndex = normalizeGalleryIndex(index, count);
  const currentUri = widget.images[safeIndex] ?? "";

  useEffect(() => {
    if (index !== safeIndex) {
      setIndex(safeIndex);
    }
  }, [index, safeIndex]);

  useEffect(
    () => () => {
      if (slideTimerRef.current !== null) {
        clearTimeout(slideTimerRef.current);
      }
    },
    [],
  );

  const goTo = (target: number, direction: number) => {
    const next = normalizeGalleryIndex(target, count);

    if (next === safeIndex) {
      return;
    }

    if (!reducedMotion) {
      setSlide({
        from: safeIndex,
        direction: direction >= 0 ? 1 : -1,
      });

      if (slideTimerRef.current !== null) {
        clearTimeout(slideTimerRef.current);
      }

      slideTimerRef.current = setTimeout(() => {
        slideTimerRef.current = null;
        setSlide(null);
      }, SLIDE_DURATION_MS);
    }

    setIndex(next);
  };

  const step = (delta: number) => {
    goTo(stepGalleryIndex(safeIndex, count, delta), delta);
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    swipedRef.current = false;

    if (editing || event.pointerType === "mouse") {
      return;
    }

    swipeRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = swipeRef.current;

    if (!start || start.pointerId !== event.pointerId) {
      return;
    }

    swipeRef.current = null;

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;

    if (Math.abs(deltaX) < 40 || Math.abs(deltaX) <= Math.abs(deltaY)) {
      return;
    }

    swipedRef.current = true;
    step(deltaX < 0 ? 1 : -1);
  };

  const handlePointerCancel = () => {
    swipeRef.current = null;
  };

  const handleOpenViewer = () => {
    if (swipedRef.current) {
      swipedRef.current = false;
      return;
    }

    setViewerOpen(true);
  };

  const emptyBody = (
    <>
      <ImageIcon className="size-7 text-surface-foreground" strokeWidth={1.8} />
      <span className="flex flex-col items-center gap-0.5">
        <span className="text-sm font-semibold text-foreground">
          {t("home.widgets.gallery.empty")}
        </span>
        <span className="text-center text-xs text-muted-foreground">
          {t("home.widgets.gallery.emptyHint")}
        </span>
      </span>
    </>
  );

  let content: ReactNode;

  if (count === 0) {
    content = editing ? (
      <button
        aria-label={t("home.widgets.gallery.addImages")}
        className="flex flex-1 cursor-pointer flex-col items-center justify-center gap-2 px-3 select-none focus-visible:outline-none [-webkit-touch-callout:none]"
        data-grid-drag=""
        onClick={() => onOpenOverlay?.()}
        onFocus={onFocus}
        type="button"
      >
        {emptyBody}
      </button>
    ) : (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 px-3">
        {emptyBody}
      </div>
    );
  } else if (editing) {
    content = (
      <button
        aria-label={t("home.widgets.gallery.editImages")}
        className="group/gallery absolute inset-0 cursor-pointer select-none focus-visible:outline-none [-webkit-touch-callout:none]"
        data-grid-drag=""
        onClick={() => onOpenOverlay?.()}
        onFocus={onFocus}
        type="button"
      >
        <GalleryImage
          alt=""
          className="h-full w-full object-cover"
          uri={currentUri}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-black/0 transition-colors duration-200 group-hover/gallery:bg-black/35"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute right-3 top-3 z-10 flex size-8 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-md"
        >
          <Images className="size-4" />
        </span>
      </button>
    );
  } else {
    const showThumbnails = size === "4x4";

    content = (
      <div
        className="relative flex flex-1 touch-pan-y overflow-hidden bg-muted"
        onPointerCancel={handlePointerCancel}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        <button
          aria-label={t("home.widgets.gallery.open")}
          className="absolute inset-0 cursor-zoom-in focus-visible:outline-none"
          onClick={handleOpenViewer}
          type="button"
        >
          <GallerySlides
            alt=""
            className="h-full w-full"
            imageClassName="h-full w-full object-cover"
            images={widget.images}
            index={safeIndex}
            skeletonClassName="h-full w-full rounded-none"
            slide={reducedMotion ? null : slide}
          />
        </button>

        {count > 1 ? (
          <>
            <button
              aria-label={t("home.widgets.gallery.previousImage")}
              className="absolute left-2 top-1/2 z-10 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              onClick={(event) => {
                event.stopPropagation();
                step(-1);
              }}
              type="button"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              aria-label={t("home.widgets.gallery.nextImage")}
              className="absolute right-2 top-1/2 z-10 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              onClick={(event) => {
                event.stopPropagation();
                step(1);
              }}
              type="button"
            >
              <ChevronRight className="size-4" />
            </button>
          </>
        ) : null}

        {count > 1 && showThumbnails ? (
          <div className="absolute inset-x-0 bottom-0 z-10 flex gap-1.5 overflow-x-auto bg-gradient-to-t from-black/70 to-transparent p-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {widget.images.map((uri, imageIndex) => (
              <button
                aria-current={imageIndex === safeIndex ? "true" : undefined}
                aria-label={t("home.widgets.gallery.goToImage", {
                  index: imageIndex + 1,
                })}
                className={`relative size-10 shrink-0 overflow-hidden rounded-md ring-2 transition ${
                  imageIndex === safeIndex
                    ? "ring-white"
                    : "opacity-70 ring-transparent hover:opacity-100"
                }`}
                key={`${uri}-${imageIndex}`}
                onClick={() =>
                  goTo(imageIndex, imageIndex > safeIndex ? 1 : -1)
                }
                type="button"
              >
                <GalleryImage
                  alt=""
                  className="h-full w-full object-cover"
                  skeletonClassName="h-full w-full"
                  uri={uri}
                />
              </button>
            ))}
          </div>
        ) : null}

        {count > 1 && !showThumbnails ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center px-2 pb-1">
            <div className="pointer-events-auto flex max-w-full gap-1.5 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {widget.images.map((uri, imageIndex) => (
                <button
                  aria-current={imageIndex === safeIndex ? "true" : undefined}
                  aria-label={t("home.widgets.gallery.goToImage", {
                    index: imageIndex + 1,
                  })}
                  className={`size-2.5 shrink-0 rounded-full transition ${
                    imageIndex === safeIndex
                      ? "bg-white"
                      : "bg-white/50 hover:bg-white/75"
                  }`}
                  key={`${uri}-${imageIndex}`}
                  onClick={() =>
                    goTo(imageIndex, imageIndex > safeIndex ? 1 : -1)
                  }
                  type="button"
                />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="relative flex flex-1 overflow-hidden bg-muted">
      {content}

      <Dialog
        open={!editing && viewerOpen && currentUri !== ""}
        onOpenChange={setViewerOpen}
      >
        <DialogContent className="w-auto max-w-[92vw] bg-transparent p-0 text-white ring-0 sm:max-w-none">
          <DialogTitle className="sr-only">
            {t("home.widgets.gallery.viewerLabel")}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {t("home.widgets.gallery.viewerLabel")}
          </DialogDescription>
          <div className="relative flex h-[min(85dvh,700px)] w-[min(92vw,1040px)] items-center justify-center overflow-hidden rounded-2xl bg-black">
            <GallerySlides
              alt={t("home.widgets.gallery.viewerLabel")}
              className="absolute inset-0"
              fade
              imageClassName="max-h-full max-w-full object-contain"
              images={widget.images}
              index={safeIndex}
              skeletonClassName="h-full w-full rounded-none"
              slide={reducedMotion ? null : slide}
            />
            {count > 1 ? (
              <>
                <div className="pointer-events-none absolute inset-y-0 left-4 z-10 flex items-center">
                  <Button
                    aria-label={t("home.widgets.gallery.previousImage")}
                    className="pointer-events-auto bg-black/60 text-white hover:bg-black/80 hover:text-white"
                    onClick={() => step(-1)}
                    size="icon"
                    type="button"
                    variant="ghost"
                  >
                    <ChevronLeft />
                  </Button>
                </div>
                <div className="pointer-events-none absolute inset-y-0 right-4 z-10 flex items-center">
                  <Button
                    aria-label={t("home.widgets.gallery.nextImage")}
                    className="pointer-events-auto bg-black/60 text-white hover:bg-black/80 hover:text-white"
                    onClick={() => step(1)}
                    size="icon"
                    type="button"
                    variant="ghost"
                  >
                    <ChevronRight />
                  </Button>
                </div>
              </>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
