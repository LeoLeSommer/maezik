import { resolveSwipeDirection } from "@/shared/hooks/useSwipe";

describe("resolveSwipeDirection", () => {
  it("ignores a horizontal delta below the threshold", () => {
    expect(resolveSwipeDirection(-39, 0)).toBeNull();
    expect(resolveSwipeDirection(39, 0)).toBeNull();
  });

  it("ignores a vertical-dominant gesture", () => {
    expect(resolveSwipeDirection(-60, 60)).toBeNull();
    expect(resolveSwipeDirection(60, -80)).toBeNull();
  });

  it("returns 1 when swiping left", () => {
    expect(resolveSwipeDirection(-40, 0)).toBe(1);
  });

  it("returns -1 when swiping right", () => {
    expect(resolveSwipeDirection(40, 0)).toBe(-1);
  });
});
