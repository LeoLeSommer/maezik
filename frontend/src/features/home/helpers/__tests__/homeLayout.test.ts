import {
  getHomeLayout,
  PAGE_MAX_WIDTH,
} from "@/features/home/helpers/homeLayout";

describe("getHomeLayout", () => {
  it("keeps the profile above the grid on compact screens", () => {
    const layout = getHomeLayout(375);

    expect(layout.compact).toBe(true);
    expect(layout.gridWidth).toBe(375);
    expect(layout.profileWidth).toBe(375 - 32);
  });

  it("places the profile to the right of the grid on wide screens", () => {
    const layout = getHomeLayout(1440);

    expect(layout.compact).toBe(false);
    expect(layout.pageWidth).toBe(PAGE_MAX_WIDTH);
    expect(layout.profileWidth).toBe(360);
    expect(layout.gridWidth).toBe(PAGE_MAX_WIDTH - layout.profileWidth);
  });

  it("shrinks both columns when the window is narrower", () => {
    const layout = getHomeLayout(1024);

    expect(layout.compact).toBe(false);
    expect(layout.pageWidth).toBe(1024 - 32);
    expect(layout.profileWidth).toBeGreaterThanOrEqual(260);
    expect(layout.gridWidth + layout.profileWidth).toBe(layout.pageWidth);
  });
});
