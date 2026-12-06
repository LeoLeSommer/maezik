"use client";

import { useLayoutEffect, useRef, useState } from "react";

import FitMeasurer from "@/features/home/components/widgets/FitMeasurer";
import {
  EMPTY_WIDGET_FONT_SIZE,
  getWidgetTextStyle,
} from "@/features/home/helpers/textFit";
import useTheme from "@/shared/hooks/useTheme";

const FONT_SIZE_ANIMATION_MS = 140;

type Box = {
  width: number;
  height: number;
};

export type TextWidgetProps = {
  text: string;
  editing: boolean;
  onChangeText: (text: string) => void;
  onFittedFontSize?: (fontSize: number) => void;
  onFocus?: () => void;
  initialFontSize?: number;
  accessibilityLabel: string;
  placeholder: string;
};

export default function TextWidget({
  text,
  editing,
  onChangeText,
  onFittedFontSize,
  onFocus,
  initialFontSize,
  accessibilityLabel,
  placeholder,
}: TextWidgetProps) {
  const { colors } = useTheme();
  const [box, setBox] = useState<Box>({ width: 0, height: 0 });
  const [fontSize, setFontSize] = useState<number | null>(
    initialFontSize ?? null,
  );
  const [growthPending, setGrowthPending] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const node = containerRef.current;

    if (!node) {
      return;
    }

    const measure = () => {
      const rect = node.getBoundingClientRect();

      setBox((current) =>
        current.width === rect.width && current.height === rect.height
          ? current
          : { width: rect.width, height: rect.height },
      );
    };

    measure();

    const observer = new ResizeObserver(measure);

    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  const handleChangeText = (nextText: string) => {
    setGrowthPending(text === "" || nextText.length < text.length);

    if (nextText === "") {
      setFontSize(null);
    }

    onChangeText(nextText);
  };

  const handleSettled = (size: number) => {
    setGrowthPending(false);
    setFontSize((current) => (current === size ? current : size));
    onFittedFontSize?.(size);
  };

  const isEmpty = text === "";
  const textFontSize = isEmpty ? EMPTY_WIDGET_FONT_SIZE : fontSize;
  const currentFitSize = textFontSize ?? EMPTY_WIDGET_FONT_SIZE;
  const fitKey = editing
    ? `${box.width}x${box.height}:${text}:${currentFitSize}`
    : `${box.width}x${box.height}:${text}`;
  const textTransition = `font-size ${FONT_SIZE_ANIMATION_MS}ms ease-out, line-height ${FONT_SIZE_ANIMATION_MS}ms ease-out`;

  return (
    <div
      className="relative flex h-full w-full overflow-hidden"
      ref={containerRef}
    >
      {!isEmpty && box.width > 0 && box.height > 0 ? (
        <FitMeasurer
          key={fitKey}
          allowGrowth={growthPending}
          currentFontSize={currentFitSize}
          editing={editing}
          height={box.height}
          onSettled={handleSettled}
          text={text}
          width={box.width}
        />
      ) : null}

      {editing ? (
        <textarea
          aria-label={accessibilityLabel}
          className="h-full w-full resize-none overflow-hidden bg-transparent p-0 outline-none placeholder:text-muted-foreground"
          onChange={(event) => handleChangeText(event.target.value)}
          onFocus={onFocus}
          placeholder={placeholder}
          style={{
            ...getWidgetTextStyle(currentFitSize, colors.foreground),
            transition: textTransition,
          }}
          value={text}
        />
      ) : isEmpty ? (
        <p
          className="text-muted-foreground"
          style={getWidgetTextStyle(
            EMPTY_WIDGET_FONT_SIZE,
            colors.mutedForeground,
          )}
        >
          {placeholder}
        </p>
      ) : textFontSize !== null ? (
        <p
          className="whitespace-pre-wrap break-words"
          style={{
            ...getWidgetTextStyle(textFontSize, colors.foreground),
            transition: textTransition,
          }}
        >
          {text}
        </p>
      ) : null}
    </div>
  );
}
