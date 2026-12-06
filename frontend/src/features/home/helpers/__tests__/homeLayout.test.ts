import {
  getCardRect,
  getGridMetrics,
} from "@/features/home/helpers/gridLayout";
import {
  getHomeLayout,
  PAGE_MAX_WIDTH,
} from "@/features/home/helpers/homeLayout";

function getFourByFourSize(windowWidth: number, gridWidth: number) {
  const metrics = getGridMetrics(windowWidth, gridWidth);

  return getCardRect(
    { id: "profile", x: 0, y: 0, width: 4, height: 4 },
    metrics,
  );
}

describe("getHomeLayout", () => {
  it("keeps the profile above the grid on compact screens", () => {
    const layout = getHomeLayout(375);

    expect(layout.compact).toBe(true);
    expect(layout.gridWidth).toBe(375);
    expect(layout.pageWidth).toBe(375);
  });

  it("places the profile beside the grid on wide screens", () => {
    const layout = getHomeLayout(1440);

    expect(layout.compact).toBe(false);
    expect(layout.pageWidth).toBe(layout.profileWidth + layout.gridWidth);
    expect(layout.pageWidth).toBeLessThanOrEqual(PAGE_MAX_WIDTH);
  });

  it("shrinks the page when the window is narrower", () => {
    const layout = getHomeLayout(1024);

    expect(layout.compact).toBe(false);
    expect(layout.pageWidth).toBeLessThanOrEqual(1024 - 32);
    expect(layout.gridWidth + layout.profileWidth).toBe(layout.pageWidth);
  });

  it("sizes the profile like a 4x4 widget on compact screens", () => {
    const layout = getHomeLayout(375);
    const widget = getFourByFourSize(375, layout.gridWidth);

    expect(layout.profileWidth).toBe(widget.width);
    expect(layout.profileWidth).toBe(widget.height);
  });

  it("sizes the profile like a 4x4 widget on wide screens", () => {
    const layout = getHomeLayout(1440);
    const widget = getFourByFourSize(1440, layout.gridWidth);

    expect(layout.profileWidth).toBe(widget.width);
    expect(layout.profileWidth).toBe(widget.height);
  });

  it("sizes the profile like a 4x4 widget at every window width", () => {
    for (let windowWidth = 320; windowWidth <= 2000; windowWidth += 7) {
      const layout = getHomeLayout(windowWidth);
      const widget = getFourByFourSize(windowWidth, layout.gridWidth);

      expect(layout.profileWidth).toBe(widget.width);
      expect(layout.profileWidth).toBe(widget.height);
    }
  });
});
