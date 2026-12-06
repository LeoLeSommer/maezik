"use client";

import { useCallback, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import LinkIcon from "@/features/home/components/widgets/LinkIcon";
import type { CardSize } from "@/features/home/helpers/gridLayout";
import {
  getLinkHost,
  getLinkLabel,
  normalizeLinkUrl,
} from "@/features/home/helpers/linkWidget";
import type { LinkWidgetData } from "@/features/home/helpers/widgets";

const FALLBACK_ICON_SIZE = 44;
const SQUARE_ICON_RATIO = 0.5;
const LABEL_MAX_LINES = 3;
const LABEL_LINE_HEIGHT = 24;

export type LinkWidgetProps = {
  widget: LinkWidgetData;
  size: CardSize;
  editing: boolean;
  focusUrlRequest?: number;
  onChangeLink: (link: LinkWidgetData) => void;
  onFocus?: () => void;
  onPressImage?: () => void;
  contentWidth?: number;
  contentHeight?: number;
};

export default function LinkWidget({
  widget,
  size,
  editing,
  focusUrlRequest,
  onChangeLink,
  onFocus,
  onPressImage,
  contentWidth = 0,
  contentHeight = 0,
}: LinkWidgetProps) {
  const { t } = useTranslation();
  const urlRef = useRef<HTMLInputElement>(null);
  const labelRef = useRef<HTMLTextAreaElement>(null);
  const url = normalizeLinkUrl(widget.url);
  const host = getLinkHost(widget.url);
  const label = getLinkLabel(widget);
  const isEmpty = url === "";
  const shortSide = Math.min(contentWidth, contentHeight);
  const isWide = size === "4x2";
  const isTall = size === "2x4";
  const isSquare = size === "2x2";
  const isIconOnly = size === "1x1";
  const allowsMultilineLabel = isWide || isTall;
  const iconSize =
    shortSide > 0
      ? isSquare
        ? shortSide * SQUARE_ICON_RATIO
        : shortSide
      : FALLBACK_ICON_SIZE;

  useEffect(() => {
    if (focusUrlRequest === undefined) {
      return;
    }

    urlRef.current?.focus();
  }, [focusUrlRequest]);

  const resizeLabel = useCallback(() => {
    const element = labelRef.current;

    if (!element) {
      return;
    }

    element.style.height = "auto";
    element.style.height = `${Math.min(
      element.scrollHeight,
      LABEL_LINE_HEIGHT * LABEL_MAX_LINES,
    )}px`;
  }, []);

  useEffect(() => {
    resizeLabel();
  }, [resizeLabel, widget.label]);

  const handleOpen = useCallback(() => {
    if (url === "") {
      return;
    }

    window.open(url, "_blank", "noopener,noreferrer");
  }, [url]);

  const icon = (
    <LinkIcon fill={size === "1x1"} size={iconSize} widget={widget} />
  );
  const iconElement =
    editing && onPressImage && size !== "1x1" ? (
      <button
        aria-label={t("home.linkWidgetImageLabel")}
        className="transition active:opacity-60"
        onClick={onPressImage}
        type="button"
      >
        {icon}
      </button>
    ) : (
      icon
    );

  const arrow = !isEmpty ? (
    <span aria-hidden className="text-lg font-semibold text-muted-foreground">
      ↗
    </span>
  ) : null;

  const textBlock = editing ? (
    <div className="flex flex-col gap-1">
      {allowsMultilineLabel ? (
        <textarea
          ref={labelRef}
          aria-label={t("home.linkWidgetTitleLabel")}
          className="w-full resize-none overflow-y-auto bg-transparent p-0 text-base font-semibold text-foreground outline-none placeholder:text-muted-foreground"
          onChange={(event) =>
            onChangeLink({ ...widget, label: event.target.value })
          }
          onFocus={onFocus}
          placeholder={t("home.linkWidgetTitlePlaceholder")}
          rows={1}
          value={widget.label}
        />
      ) : (
        <input
          aria-label={t("home.linkWidgetTitleLabel")}
          className="w-full bg-transparent p-0 text-base font-semibold text-foreground outline-none placeholder:text-muted-foreground"
          onChange={(event) =>
            onChangeLink({ ...widget, label: event.target.value })
          }
          onFocus={onFocus}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              urlRef.current?.focus();
            }
          }}
          placeholder={t("home.linkWidgetTitlePlaceholder")}
          type="text"
          value={widget.label}
        />
      )}

      <input
        ref={urlRef}
        aria-label={t("home.linkWidgetUrlLabel")}
        autoCapitalize="off"
        autoCorrect="off"
        className="w-full bg-transparent p-0 text-xs font-medium text-muted-foreground outline-none placeholder:text-muted-foreground"
        onChange={(event) =>
          onChangeLink({ ...widget, url: event.target.value })
        }
        onFocus={onFocus}
        placeholder={t("home.linkWidgetUrlPlaceholder")}
        spellCheck={false}
        type="url"
        value={widget.url}
      />
    </div>
  ) : isEmpty ? (
    <div className="flex flex-col gap-1">
      <span className="text-sm font-semibold text-muted-foreground">
        {t("home.linkWidgetEmpty")}
      </span>
      <span className="text-xs text-muted-foreground">
        {t("home.linkWidgetEmptyHint")}
      </span>
    </div>
  ) : (
    <div className="flex flex-col gap-1">
      <span
        className={`text-base font-semibold text-foreground ${
          allowsMultilineLabel ? "line-clamp-3" : "truncate"
        }`}
      >
        {label}
      </span>
      {host !== "" && host !== label ? (
        <span className="truncate text-xs font-medium text-muted-foreground">
          {host}
        </span>
      ) : null}
    </div>
  );

  const body = isIconOnly ? (
    <div className="flex flex-1 items-center justify-center">{iconElement}</div>
  ) : isWide ? (
    <div className="flex flex-1 items-stretch gap-3">
      {iconElement}
      <div className="flex flex-1 flex-col justify-center">{textBlock}</div>
    </div>
  ) : isTall ? (
    <div className="flex flex-1 flex-col justify-between gap-2">
      {iconElement}
      {textBlock}
    </div>
  ) : (
    <div className="flex flex-1 flex-col justify-between gap-2">
      <div className="flex items-start justify-between">
        {iconElement}
        {arrow}
      </div>
      {textBlock}
    </div>
  );

  if (editing || isEmpty) {
    return body;
  }

  return (
    <button
      aria-label={t("home.linkWidgetOpen", { name: label })}
      className="flex h-full w-full flex-1 text-left transition active:opacity-60"
      onClick={handleOpen}
      type="button"
    >
      {body}
    </button>
  );
}
