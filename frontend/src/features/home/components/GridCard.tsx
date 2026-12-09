"use client";

import { useTranslation } from "react-i18next";

import type { GridCard as GridCardModel } from "@/features/home/helpers/gridLayout";
import type {
  HomeWidget,
  LinkWidgetData,
} from "@/features/home/helpers/widgets";
import type { GridPointerHandlers } from "@/features/home/hooks/useGridDrag";

import WidgetRenderer from "./widgets/WidgetRenderer";

const CARD_CONTENT_INSET = 34; // 1px border + 16px padding on each side.

function ignoreTextChange() {}

function ignoreLinkChange() {}

export type GridCardProps = {
  card: GridCardModel;
  widget: HomeWidget;
  x: number;
  y: number;
  width: number;
  height: number;
  pointerHandlers?: GridPointerHandlers;
  onChangeWidgetText?: (text: string) => void;
  onChangeWidgetLink?: (link: LinkWidgetData) => void;
  onWidgetFitted?: (fontSize: number) => void;
  onActivate?: (cardId: string) => void;
  onPressImage?: (cardId: string) => void;
  onClickShouldIgnore?: () => boolean;
  initialWidgetFontSize?: number;
  focusUrlRequest?: number;
  editing?: boolean;
  active?: boolean;
  disabled?: boolean;
  overlay?: boolean;
  overlaySettling?: boolean;
  overlayX?: number;
  overlayY?: number;
  overlayScale?: number;
};

export default function GridCard({
  card,
  widget,
  x,
  y,
  width,
  height,
  pointerHandlers,
  onChangeWidgetText,
  onChangeWidgetLink,
  onWidgetFitted,
  onActivate,
  onPressImage,
  onClickShouldIgnore,
  initialWidgetFontSize,
  focusUrlRequest,
  editing = false,
  active = false,
  disabled = false,
  overlay = false,
  overlaySettling = false,
  overlayX = 0,
  overlayY = 0,
  overlayScale = 1,
}: GridCardProps) {
  const { t } = useTranslation();
  const cardNumber = card.id.replace("card-", "");
  const accentIndex = Number(cardNumber) % 6;
  const isActive = !overlay && editing && active;
  const isFullBleed =
    (widget.type === "link" && card.size === "1x1") ||
    widget.type === "video" ||
    widget.type === "youtube" ||
    widget.type === "bandcamp";
  const contentInset = isFullBleed ? 0 : CARD_CONTENT_INSET;
  const contentWidth = Math.max(0, width - contentInset);
  const contentHeight = Math.max(0, height - contentInset);

  const body = (
    <div
      className={`theme-card-body flex h-full w-full overflow-hidden rounded-3xl ${
        isFullBleed ? "" : "border border-border p-4"
      } ${isActive ? "theme-card-body-active" : ""} ${
        overlay ? "theme-card-body-lifted" : ""
      }`}
    >
      <WidgetRenderer
        accessibilityLabel={t("home.textWidgetLabel", {
          number: cardNumber,
        })}
        contentHeight={contentHeight}
        contentWidth={contentWidth}
        editing={editing}
        focusUrlRequest={focusUrlRequest}
        initialFontSize={initialWidgetFontSize}
        onChangeLink={onChangeWidgetLink ?? ignoreLinkChange}
        onChangeText={onChangeWidgetText ?? ignoreTextChange}
        onFittedFontSize={onWidgetFitted}
        onFocusWidget={onActivate ? () => onActivate(card.id) : undefined}
        onPressImage={onPressImage ? () => onPressImage(card.id) : undefined}
        placeholder={t("home.textWidgetPlaceholder")}
        size={card.size}
        widget={widget}
      />
    </div>
  );

  return (
    <div
      className={`theme-card absolute left-0 top-0 rounded-3xl bg-card ${
        overlay ? "pointer-events-none z-50 shadow-2xl" : "shadow-sm"
      } ${disabled ? "pointer-events-none" : ""}`}
      data-accent={accentIndex}
      onClick={editing && onActivate ? () => onActivate(card.id) : undefined}
      onClickCapture={(event) => {
        if (onClickShouldIgnore?.()) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
      onFocusCapture={
        editing && onActivate ? () => onActivate(card.id) : undefined
      }
      onLostPointerCapture={pointerHandlers?.onLostPointerCapture}
      onPointerCancel={pointerHandlers?.onPointerCancel}
      onPointerDown={pointerHandlers?.onPointerDown}
      onPointerMove={pointerHandlers?.onPointerMove}
      onPointerUp={pointerHandlers?.onPointerUp}
      style={
        overlay
          ? {
              width,
              height,
              transform: `translate(${overlayX}px, ${overlayY}px) scale(${overlayScale})`,
              transformOrigin: "top left",
              transition: overlaySettling ? "transform 200ms ease-out" : "none",
              touchAction: "none",
            }
          : {
              width,
              height,
              transform: `translate(${x}px, ${y}px)`,
              transformOrigin: "top left",
              transition:
                "transform 200ms ease-out, width 200ms ease-out, height 200ms ease-out",
              touchAction: editing ? "none" : "auto",
            }
      }
    >
      {body}

      {!overlay && editing && active ? (
        <span
          aria-hidden
          className="theme-card-active pointer-events-none absolute inset-0 rounded-3xl border-2 border-primary"
        />
      ) : null}
    </div>
  );
}
