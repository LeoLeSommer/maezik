import { getScrollOffsetToReveal } from "@/features/home/helpers/scrollIntoView";

const rect = { x: 16, y: 400, width: 173, height: 173 };

describe("getScrollOffsetToReveal", () => {
  it("keeps the current offset when the card is already visible", () => {
    expect(getScrollOffsetToReveal(rect, 600, 100)).toBe(100);
  });

  it("scrolls down just enough to reveal a card below the viewport", () => {
    expect(getScrollOffsetToReveal(rect, 500, 0)).toBe(89);
  });

  it("scrolls up just enough to reveal a card above the viewport", () => {
    expect(getScrollOffsetToReveal(rect, 600, 450)).toBe(384);
  });

  it("clamps the offset to zero", () => {
    expect(getScrollOffsetToReveal({ ...rect, y: 8 }, 600, 100)).toBe(0);
  });

  it("keeps the current offset when the viewport is not measured", () => {
    expect(getScrollOffsetToReveal(rect, 0, 0)).toBe(0);
    expect(getScrollOffsetToReveal(rect, 0, 120)).toBe(120);
  });
});
