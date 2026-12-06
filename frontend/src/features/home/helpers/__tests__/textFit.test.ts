import {
  clampFontSize,
  FIT_TOLERANCE,
  getMeasuredText,
  getWidgetTextStyle,
  initialFitBounds,
  MAX_WIDGET_FONT_SIZE,
  MIN_WIDGET_FONT_SIZE,
  nextFitCandidate,
  resolveFitSize,
  shrinkFitSize,
  stepFit,
  WIDGET_LINE_HEIGHT_RATIO,
} from "@/features/home/helpers/textFit";

describe("clampFontSize", () => {
  it("keeps sizes inside the allowed range", () => {
    expect(clampFontSize(4)).toBe(MIN_WIDGET_FONT_SIZE);
    expect(clampFontSize(120)).toBe(MAX_WIDGET_FONT_SIZE);
    expect(clampFontSize(24)).toBe(24);
  });
});

describe("shrinkFitSize", () => {
  it("returns null when the text already fits", () => {
    expect(shrinkFitSize(32, 100, 140)).toBeNull();
  });

  it("shrinks proportionally to the available height", () => {
    expect(shrinkFitSize(29, 200, 139)).toBe(19.5);
  });

  it("never goes below the minimum font size", () => {
    expect(shrinkFitSize(12, 1000, 10)).toBe(MIN_WIDGET_FONT_SIZE);
  });

  it("returns null for invalid measurements", () => {
    expect(shrinkFitSize(0, 100, 80)).toBeNull();
    expect(shrinkFitSize(48, 0, 80)).toBeNull();
    expect(shrinkFitSize(48, 100, 0)).toBeNull();
  });
});

describe("getMeasuredText", () => {
  it("counts a trailing empty line while editing", () => {
    expect(getMeasuredText("a\n", true)).toBe("a\n\u200B");
    expect(getMeasuredText("a", true)).toBe("a");
  });

  it("keeps the text unchanged while reading", () => {
    expect(getMeasuredText("a\n", false)).toBe("a\n");
  });
});

describe("fit bounds", () => {
  it("starts across the full font size range", () => {
    expect(initialFitBounds()).toEqual({
      low: MIN_WIDGET_FONT_SIZE,
      high: MAX_WIDGET_FONT_SIZE,
      best: null,
      done: false,
    });
  });

  it("targets the middle of the range", () => {
    expect(nextFitCandidate(initialFitBounds())).toBe(
      (MIN_WIDGET_FONT_SIZE + MAX_WIDGET_FONT_SIZE) / 2,
    );
  });
});

describe("stepFit", () => {
  it("settles at the max size when it fits", () => {
    expect(stepFit(initialFitBounds(), MAX_WIDGET_FONT_SIZE, true)).toEqual({
      low: MAX_WIDGET_FONT_SIZE,
      high: MAX_WIDGET_FONT_SIZE,
      best: MAX_WIDGET_FONT_SIZE,
      done: true,
    });
  });

  it("lowers the high bound when the candidate overflows", () => {
    expect(stepFit(initialFitBounds(), MAX_WIDGET_FONT_SIZE, false)).toEqual({
      low: MIN_WIDGET_FONT_SIZE,
      high: MAX_WIDGET_FONT_SIZE,
      best: null,
      done: false,
    });
  });

  it("keeps the largest fitting candidate as best", () => {
    const overflowing = stepFit(
      initialFitBounds(),
      MAX_WIDGET_FONT_SIZE,
      false,
    );
    const fitting = stepFit(overflowing, 30, true);

    expect(fitting.best).toBe(30);
    expect(fitting.low).toBe(30);
    expect(fitting.high).toBe(MAX_WIDGET_FONT_SIZE);
  });

  it("is done once the range is below the tolerance", () => {
    const bounds = {
      low: 20,
      high: 20 + FIT_TOLERANCE / 2,
      best: 20,
      done: false,
    };

    expect(stepFit(bounds, bounds.low, true).done).toBe(true);
  });
});

describe("resolveFitSize", () => {
  it("returns the best fitting size", () => {
    expect(resolveFitSize({ low: 20, high: 30, best: 20, done: true })).toBe(
      20,
    );
  });

  it("falls back to the minimum without a fitting size", () => {
    expect(resolveFitSize(initialFitBounds())).toBe(MIN_WIDGET_FONT_SIZE);
  });
});

describe("getWidgetTextStyle", () => {
  const color = "#242A2E";

  it("scales line height with the font size", () => {
    const style = getWidgetTextStyle(24, color);

    expect(style.fontSize).toBe(24);
    expect(style.lineHeight).toBe(24 * WIDGET_LINE_HEIGHT_RATIO);
    expect(style.color).toBe(color);
  });

  it("keeps the shared typography consistent", () => {
    expect(getWidgetTextStyle(48, color)).toMatchObject({
      fontWeight: "600",
      padding: 0,
      margin: 0,
    });
  });
});
