"use client";

import { cn } from "cn";
import {
  ArrowLeft,
  ArrowRight,
  GripVertical,
  Plus,
  Trash2,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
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
import useReducedMotion from "@/shared/hooks/useReducedMotion";

const FLIP_DURATION_MS = 220;
const REMOVE_DURATION_MS = 160;
const SETTLE_DURATION_MS = 180;
const ENTER_STAGGER_MS = 45;
const ENTER_DURATION_MS = 520;

type GalleryItem = {
  key: string;
  uri: string;
};

type GalleryDrag = {
  pointerId: number;
  from: number;
  to: number;
  key: string;
  uri: string;
  width: number;
  height: number;
  offsetX: number;
  offsetY: number;
  x: number;
  y: number;
};

type GallerySettle = {
  uri: string;
  width: number;
  height: number;
  x: number;
  y: number;
};

function GalleryThumb({ uri }: { uri: string }) {
  const { url, loading } = useMediaUrl(uri);

  if (loading || url === "") {
    return <Skeleton className="h-full w-full rounded-none" />;
  }

  return (
    <img
      alt=""
      className="h-full w-full object-cover"
      draggable={false}
      src={url}
    />
  );
}

function galleryItems(images: string[]): GalleryItem[] {
  const occurrences = new Map<string, number>();

  return images.map((uri) => {
    const occurrence = (occurrences.get(uri) ?? 0) + 1;

    occurrences.set(uri, occurrence);

    return { key: `${uri}#${occurrence}`, uri };
  });
}

function moveItem<T>(items: T[], from: number, to: number): T[] {
  if (
    from === to ||
    from < 0 ||
    to < 0 ||
    from >= items.length ||
    to >= items.length
  ) {
    return items;
  }

  const next = [...items];
  const [moved] = next.splice(from, 1);

  if (moved === undefined) {
    return items;
  }

  next.splice(to, 0, moved);

  return next;
}

function listGeometry(list: HTMLUListElement | null) {
  if (!list) {
    return null;
  }

  const items = Array.from(
    list.querySelectorAll<HTMLElement>("[data-gallery-slot]"),
  ).sort((first, second) => first.offsetLeft - second.offsetLeft);
  const first = items[0];

  if (!first) {
    return null;
  }

  const second = items[1];
  const width = first.offsetWidth;

  if (width === 0) {
    return null;
  }

  const gap = second ? second.offsetLeft - first.offsetLeft - width : 0;
  const rect = list.getBoundingClientRect();

  return { gap, left: rect.left, step: width + gap, top: rect.top };
}

function targetIndexAtPoint(
  list: HTMLUListElement | null,
  clientX: number,
  count: number,
): number | null {
  if (count === 0) {
    return null;
  }

  const geometry = listGeometry(list);

  if (!geometry) {
    return null;
  }

  const index = Math.floor((clientX - geometry.left) / geometry.step);

  return Math.max(0, Math.min(count - 1, index));
}

function useFlipOrder(
  listRef: RefObject<HTMLUListElement | null>,
  orderKey: string,
  enabled: boolean,
) {
  const rectsRef = useRef(new Map<string, DOMRect>());

  useLayoutEffect(() => {
    const list = listRef.current;

    if (!list) {
      return;
    }

    const nodes = Array.from(
      list.querySelectorAll<HTMLElement>("[data-gallery-key]"),
    );

    for (const node of nodes) {
      node.getAnimations?.().forEach((animation) => animation.cancel());
    }

    const measured = nodes.map((node) => ({
      key: node.dataset.galleryKey ?? "",
      node,
      rect: node.getBoundingClientRect(),
    }));
    const nextRects = new Map<string, DOMRect>();

    for (const { key, node, rect } of measured) {
      nextRects.set(key, rect);

      if (!enabled || node.dataset.galleryDragging === "true") {
        continue;
      }

      const previous = rectsRef.current.get(key);
      const delta = previous ? previous.left - rect.left : 0;

      if (Math.abs(delta) < 0.5) {
        continue;
      }

      node.animate?.(
        [{ transform: `translateX(${delta}px)` }, { transform: "none" }],
        {
          duration: FLIP_DURATION_MS,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        },
      );
    }

    rectsRef.current = nextRects;
  }, [enabled, listRef, orderKey]);
}

export default function GalleryOverlay({
  widget,
  onChange,
  onClose,
}: WidgetOverlayProps<GalleryWidgetData>) {
  const { t } = useTranslation();
  const images = widget.images;
  const isFull = images.length >= GALLERY_MAX_IMAGES;
  const reducedMotion = useReducedMotion();
  const listRef = useRef<HTMLUListElement | null>(null);
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null);
  const [fadeLeft, setFadeLeft] = useState(false);
  const [fadeRight, setFadeRight] = useState(false);
  const dragRef = useRef<GalleryDrag | null>(null);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [drag, setDrag] = useState<GalleryDrag | null>(null);
  const [settle, setSettle] = useState<GallerySettle | null>(null);
  const dragging = drag !== null;
  const previousCountRef = useRef(images.length);

  const items = galleryItems(images);
  const orderedItems = drag ? moveItem(items, drag.from, drag.to) : items;
  const positions = new Map(
    orderedItems.map((item, position) => [item.key, position]),
  );
  const orderKey = orderedItems.map((item) => item.key).join("|");
  const seenKeysRef = useRef<Set<string>>(new Set());

  useFlipOrder(listRef, orderKey, !reducedMotion);

  useEffect(() => {
    seenKeysRef.current = new Set(items.map((item) => item.key));
  }, [items]);

  useEffect(() => {
    if (images.length > previousCountRef.current) {
      const lastIndex = images.length - 1;
      const target = listRef.current?.querySelector<HTMLElement>(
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

  useEffect(
    () => () => {
      if (settleTimerRef.current !== null) {
        clearTimeout(settleTimerRef.current);
      }
    },
    [],
  );

  useLayoutEffect(() => {
    if (!scroller) {
      return;
    }

    const update = () => {
      setFadeLeft(scroller.scrollLeft > 1);
      setFadeRight(
        scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 1,
      );
    };

    update();
    scroller.addEventListener("scroll", update, { passive: true });

    const observer = new ResizeObserver(update);

    observer.observe(scroller);

    return () => {
      scroller.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [images.length, scroller]);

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
    const commit = () => {
      onChange({
        ...widget,
        images: widget.images.filter((_, imageIndex) => imageIndex !== index),
      });
    };

    if (reducedMotion) {
      commit();

      return;
    }

    const key = items[index]?.key;
    const node = Array.from(
      listRef.current?.querySelectorAll<HTMLElement>("[data-gallery-key]") ??
        [],
    ).find((element) => element.dataset.galleryKey === key);

    if (!node?.animate) {
      commit();

      return;
    }

    const animation = node.animate(
      [
        { opacity: 1, transform: "scale(1)" },
        { opacity: 0, transform: "scale(0.85)" },
      ],
      { duration: REMOVE_DURATION_MS, easing: "ease-in", fill: "forwards" },
    );

    animation.onfinish = commit;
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

    const item = orderedItems[index];

    if (!item) {
      return;
    }

    const rect = event.currentTarget
      .closest<HTMLElement>("[data-gallery-slot]")
      ?.getBoundingClientRect();

    event.preventDefault();

    if (settleTimerRef.current !== null) {
      clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }

    const started: GalleryDrag = {
      pointerId: event.pointerId,
      from: index,
      to: index,
      key: item.key,
      uri: item.uri,
      width: rect?.width ?? 0,
      height: rect?.height ?? 0,
      offsetX: rect ? event.clientX - rect.left : 0,
      offsetY: rect ? event.clientY - rect.top : 0,
      x: event.clientX,
      y: event.clientY,
    };

    dragRef.current = started;
    setSettle(null);
    setDrag(started);
  };

  const finishDrag = useCallback(
    (current: GalleryDrag, dropped: boolean) => {
      dragRef.current = null;
      const geometry = listGeometry(listRef.current);

      setDrag(null);

      if (dropped && current.to !== current.from) {
        const next = moveGalleryImage(widget.images, current.from, current.to);

        if (next !== widget.images) {
          onChange({ ...widget, images: next });
        }
      }

      if (dropped && geometry && !reducedMotion) {
        setSettle({
          uri: current.uri,
          width: current.width,
          height: current.height,
          x: geometry.left + current.to * geometry.step,
          y: geometry.top,
        });
        settleTimerRef.current = setTimeout(() => {
          settleTimerRef.current = null;
          setSettle(null);
        }, SETTLE_DURATION_MS);
      }
    },
    [onChange, reducedMotion, widget],
  );

  // The dragged <li> moves in the DOM on every slot change, which drops
  // pointer capture, so track the pointer on window for the whole drag.
  useLayoutEffect(() => {
    if (!dragging) {
      return;
    }

    const handlePointerMove = (event: PointerEvent) => {
      const current = dragRef.current;

      if (!current || current.pointerId !== event.pointerId) {
        return;
      }

      const target = targetIndexAtPoint(
        listRef.current,
        event.clientX,
        widget.images.length,
      );

      if (target === null) {
        return;
      }

      if (
        target === current.to &&
        current.x === event.clientX &&
        current.y === event.clientY
      ) {
        return;
      }

      const next = {
        ...current,
        to: target,
        x: event.clientX,
        y: event.clientY,
      };

      dragRef.current = next;
      setDrag(next);
    };

    const handlePointerUp = (event: PointerEvent) => {
      const current = dragRef.current;

      if (!current || current.pointerId !== event.pointerId) {
        return;
      }

      finishDrag(current, true);
    };

    const handlePointerCancel = (event: PointerEvent) => {
      const current = dragRef.current;

      if (!current || current.pointerId !== event.pointerId) {
        return;
      }

      finishDrag(current, false);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerCancel);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerCancel);
    };
  }, [dragging, finishDrag, widget.images.length]);

  const ghost = drag
    ? {
        height: drag.height,
        style: {
          height: drag.height,
          transform: `translate3d(${drag.x - drag.offsetX}px, ${drag.y - drag.offsetY}px, 0) scale(1.05) rotate(1.5deg)`,
          transition: "none",
          width: drag.width,
        },
        uri: drag.uri,
        width: drag.width,
      }
    : settle
      ? {
          height: settle.height,
          style: {
            height: settle.height,
            transform: `translate3d(${settle.x}px, ${settle.y}px, 0) scale(1) rotate(0deg)`,
            transition: `transform ${SETTLE_DURATION_MS}ms ease-out`,
            width: settle.width,
          },
          uri: settle.uri,
          width: settle.width,
        }
      : null;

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

        <div className="flex min-w-0 items-center gap-3">
          <div className="relative min-w-0 flex-1">
            <div
              className="overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              ref={setScroller}
            >
              {images.length === 0 ? (
                <p className="flex min-h-44 items-center justify-center px-3 text-center text-xs text-muted-foreground">
                  {t("home.widgets.gallery.emptyHint")}
                </p>
              ) : (
                <ul className="relative flex w-max gap-3" ref={listRef}>
                  {items.map((item) => {
                    const position = positions.get(item.key) ?? 0;
                    const isDragging = drag !== null && drag.key === item.key;
                    const entering =
                      !reducedMotion && !seenKeysRef.current.has(item.key);

                    return (
                      <li
                        className={cn(
                          "relative aspect-square w-40 shrink-0 overflow-hidden rounded-2xl bg-muted ring-2 transition-opacity duration-200 sm:w-44",
                          isDragging
                            ? "opacity-35 ring-primary/50"
                            : "ring-transparent",
                          entering && "animate__animated animate__bounceIn",
                        )}
                        data-gallery-dragging={isDragging ? "true" : undefined}
                        data-gallery-index={position}
                        data-gallery-key={item.key}
                        data-gallery-slot=""
                        key={item.key}
                        style={{
                          order: position,
                          ...(entering
                            ? {
                                animationDelay: `${Math.min(position, 8) * ENTER_STAGGER_MS}ms`,
                                animationDuration: `${ENTER_DURATION_MS}ms`,
                                animationFillMode: "backwards",
                              }
                            : {}),
                        }}
                      >
                        <div
                          className={cn(
                            "h-full w-full transition-transform duration-200",
                            !reducedMotion && "hover:scale-[1.02]",
                          )}
                        >
                          <GalleryThumb uri={item.uri} />
                        </div>
                        <span className="absolute left-2 top-2 flex min-w-6 items-center justify-center rounded-full bg-black/55 px-2 py-0.5 text-xs font-semibold text-white">
                          {position + 1}
                        </span>
                        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-gradient-to-t from-black/75 via-black/45 to-transparent p-1.5">
                          <button
                            aria-label={t("home.widgets.gallery.dragImage")}
                            className="flex size-8 cursor-grab touch-none items-center justify-center rounded-lg bg-black/40 text-white transition hover:bg-black/60 active:cursor-grabbing active:scale-95"
                            onPointerDown={(event) =>
                              handleDragStart(event, position)
                            }
                            type="button"
                          >
                            <GripVertical className="size-4" />
                          </button>
                          <div className="flex items-center gap-0.5">
                            <Button
                              aria-label={t(
                                "home.widgets.gallery.moveImageLeft",
                              )}
                              className="text-white hover:bg-black/50 hover:text-white"
                              disabled={position === 0}
                              onClick={() => handleMove(position, position - 1)}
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
                              disabled={position === orderedItems.length - 1}
                              onClick={() => handleMove(position, position + 1)}
                              size="icon-sm"
                              type="button"
                              variant="ghost"
                            >
                              <ArrowRight />
                            </Button>
                            <Button
                              aria-label={t("home.widgets.gallery.removeImage")}
                              className="text-white hover:bg-black/50 hover:text-white"
                              onClick={() => handleRemove(position)}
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
            <div
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-popover to-transparent transition-opacity duration-200",
                fadeLeft ? "opacity-100" : "opacity-0",
              )}
            />
            <div
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-popover to-transparent transition-opacity duration-200",
                fadeRight ? "opacity-100" : "opacity-0",
              )}
            />
          </div>

          <button
            aria-label={t("home.widgets.gallery.addImages")}
            className="flex aspect-square w-40 shrink-0 cursor-pointer items-center justify-center rounded-2xl border-2 border-dashed border-primary/25 bg-popover shadow-md transition hover:scale-[1.02] hover:border-primary/40 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 sm:w-44"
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

      {ghost && typeof document !== "undefined"
        ? createPortal(
            <div
              aria-hidden
              className="pointer-events-none fixed left-0 top-0 z-[100] overflow-hidden rounded-2xl bg-muted shadow-2xl ring-2 ring-primary"
              style={ghost.style}
            >
              <GalleryThumb uri={ghost.uri} />
            </div>,
            document.body,
          )
        : null}
    </Dialog>
  );
}
