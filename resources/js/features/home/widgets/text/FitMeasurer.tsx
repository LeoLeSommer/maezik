"use client";

import { useLayoutEffect, useRef, useState } from "react";

import {
  clampFontSize,
  getMeasuredText,
  getWidgetTextStyle,
  initialFitBounds,
  MAX_FIT_ATTEMPTS,
  MAX_WIDGET_FONT_SIZE,
  MIN_WIDGET_FONT_SIZE,
  nextFitCandidate,
  resolveFitSize,
  shrinkFitSize,
  stepFit,
  type FitBounds,
} from "@/features/home/widgets/text/textFit";

const FIT_SAFETY_MARGIN = 4;
const GROWTH_FREE_RATIO = 0.85;

export type FitMeasurerProps = {
  text: string;
  width: number;
  height: number;
  editing: boolean;
  currentFontSize: number;
  allowGrowth: boolean;
  onSettled: (fontSize: number) => void;
};

function getLongestWord(text: string): string {
  return text
    .trim()
    .split(/\s+/)
    .reduce(
      (longest, word) => (word.length > longest.length ? word : longest),
      "",
    );
}

export default function FitMeasurer({
  text,
  width,
  height,
  editing,
  currentFontSize,
  allowGrowth,
  onSettled,
}: FitMeasurerProps) {
  const longestWord = getLongestWord(text);
  const measuredText = getMeasuredText(text, editing);
  const [candidate, setCandidate] = useState<number | null>(null);
  const bounds = useRef<FitBounds>(initialFitBounds());
  const attempts = useRef(0);
  const settled = useRef(false);
  const wordWidth = useRef<number | null>(null);
  const measuredHeight = useRef<number | null>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (settled.current) {
      return;
    }

    const wordNode = wordRef.current;

    if (!wordNode) {
      return;
    }

    if (wordWidth.current === null) {
      wordWidth.current = wordNode.getBoundingClientRect().width;
    }

    const getWidthCap = (widthAtMax: number): number =>
      widthAtMax > 0
        ? Math.floor(
            clampFontSize(
              MAX_WIDGET_FONT_SIZE * ((width - FIT_SAFETY_MARGIN) / widthAtMax),
            ) * 2,
          ) / 2
        : MAX_WIDGET_FONT_SIZE;

    const checkEditingFit = () => {
      if (
        !editing ||
        wordWidth.current === null ||
        measuredHeight.current === null
      ) {
        return;
      }

      const availableHeight = height - FIT_SAFETY_MARGIN;
      const widthCap = getWidthCap(wordWidth.current);
      const fitsHeight = measuredHeight.current <= availableHeight;
      const fitsWidth = currentFontSize <= widthCap + 0.01;

      if (fitsHeight && fitsWidth) {
        const canGrow =
          allowGrowth &&
          widthCap > currentFontSize + 1 &&
          measuredHeight.current < availableHeight * GROWTH_FREE_RATIO;

        if (canGrow) {
          bounds.current = {
            low: currentFontSize,
            high: widthCap,
            best: currentFontSize,
            done: false,
          };
          attempts.current = 0;

          const nextCandidate = nextFitCandidate(bounds.current);

          if (nextCandidate > currentFontSize + 0.5) {
            setCandidate(nextCandidate);
            return;
          }
        }

        settled.current = true;
        return;
      }

      let target = fitsWidth ? currentFontSize : widthCap;

      if (!fitsHeight) {
        const shrunk = shrinkFitSize(
          currentFontSize,
          measuredHeight.current,
          availableHeight,
        );

        if (shrunk !== null) {
          target = Math.min(target, shrunk);
        }
      }

      target = Math.max(MIN_WIDGET_FONT_SIZE, Math.floor(target * 2) / 2);
      settled.current = true;

      if (target < currentFontSize - 0.5) {
        onSettled(target);
      }
    };

    if (editing) {
      const measureNode = measureRef.current;

      if (!measureNode) {
        return;
      }

      const measured = measureNode.getBoundingClientRect().height;

      if (candidate === null) {
        if (measuredHeight.current === null) {
          measuredHeight.current = measured;
        }

        checkEditingFit();
        return;
      }

      attempts.current += 1;

      const fits = measured <= height - FIT_SAFETY_MARGIN;
      const next = stepFit(bounds.current, candidate, fits);

      bounds.current = next;

      if (next.done || attempts.current >= MAX_FIT_ATTEMPTS) {
        settled.current = true;

        const target = resolveFitSize(next);

        if (target > currentFontSize + 0.5) {
          onSettled(target);
        }

        return;
      }

      setCandidate(nextFitCandidate(next));
      return;
    }

    if (candidate === null) {
      const widthCap = getWidthCap(wordWidth.current);

      bounds.current = {
        low: MIN_WIDGET_FONT_SIZE,
        high: widthCap,
        best: null,
        done: false,
      };
      setCandidate(widthCap);
      return;
    }

    const measureNode = measureRef.current;

    if (!measureNode) {
      return;
    }

    attempts.current += 1;

    const measured = measureNode.getBoundingClientRect().height;
    const fits = measured <= height - FIT_SAFETY_MARGIN;
    const next = stepFit(bounds.current, candidate, fits);

    bounds.current = next;

    if (next.done || attempts.current >= MAX_FIT_ATTEMPTS) {
      settled.current = true;
      onSettled(resolveFitSize(next));
      return;
    }

    setCandidate(nextFitCandidate(next));
  }, [
    allowGrowth,
    candidate,
    currentFontSize,
    editing,
    height,
    onSettled,
    text,
    width,
  ]);

  const measureSize = editing ? (candidate ?? currentFontSize) : candidate;

  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <span
        className="absolute left-0 top-0 whitespace-nowrap opacity-0"
        ref={wordRef}
        style={getWidgetTextStyle(MAX_WIDGET_FONT_SIZE, "currentColor")}
      >
        {longestWord}
      </span>

      {measureSize !== null ? (
        <span
          className="absolute left-0 top-0 block opacity-0"
          ref={measureRef}
          style={{
            ...getWidgetTextStyle(measureSize, "currentColor"),
            width,
            whiteSpace: "pre-wrap",
            overflowWrap: "break-word",
          }}
        >
          {measuredText}
        </span>
      ) : null}
    </span>
  );
}
