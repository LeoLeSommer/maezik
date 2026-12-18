import {
  BUBBLE_DRIFT_MAX,
  BUBBLE_DRIFT_MIN,
  BUBBLE_DURATION_MAX,
  BUBBLE_DURATION_MIN,
  BUBBLE_OPACITY_MAX,
  BUBBLE_OPACITY_MIN,
  BUBBLE_SIZE_MAX,
  BUBBLE_SIZE_MIN,
  CARD_BUBBLE_COUNT,
  PREVIEW_BUBBLE_COUNT,
  PROFILE_BUBBLE_COUNT,
  createBubbles,
} from "@/themes/pool/bubbles";

describe("pool bubbles", () => {
  it("uses the pinned bubble counts", () => {
    expect(CARD_BUBBLE_COUNT).toBe(7);
    expect(PROFILE_BUBBLE_COUNT).toBe(5);
    expect(PREVIEW_BUBBLE_COUNT).toBe(5);
  });

  it("generates deterministic bubbles within the visual bounds", () => {
    for (const seed of [0, 1, 2, 5]) {
      const bubbles = createBubbles(CARD_BUBBLE_COUNT, seed);

      expect(bubbles).toHaveLength(CARD_BUBBLE_COUNT);
      expect(createBubbles(CARD_BUBBLE_COUNT, seed)).toEqual(bubbles);

      for (const bubble of bubbles) {
        expect(bubble.left).toBeGreaterThanOrEqual(8);
        expect(bubble.left).toBeLessThanOrEqual(88);
        expect(bubble.size).toBeGreaterThanOrEqual(BUBBLE_SIZE_MIN);
        expect(bubble.size).toBeLessThanOrEqual(BUBBLE_SIZE_MAX);
        expect(bubble.opacity).toBeGreaterThanOrEqual(BUBBLE_OPACITY_MIN);
        expect(bubble.opacity).toBeLessThanOrEqual(BUBBLE_OPACITY_MAX);
        expect(bubble.duration).toBeGreaterThanOrEqual(BUBBLE_DURATION_MIN);
        expect(bubble.duration).toBeLessThanOrEqual(BUBBLE_DURATION_MAX);
        expect(bubble.delay).toBeLessThan(0);
        expect(bubble.delay).toBeGreaterThanOrEqual(-BUBBLE_DURATION_MAX);
        expect(Math.abs(bubble.drift)).toBeGreaterThanOrEqual(BUBBLE_DRIFT_MIN);
        expect(Math.abs(bubble.drift)).toBeLessThanOrEqual(BUBBLE_DRIFT_MAX);
      }
    }
  });

  it("varies the bubbles with the accent index", () => {
    const zero = createBubbles(CARD_BUBBLE_COUNT, 0);
    const one = createBubbles(CARD_BUBBLE_COUNT, 1);
    const two = createBubbles(CARD_BUBBLE_COUNT, 2);

    expect(one).not.toEqual(zero);
    expect(two).not.toEqual(zero);
    expect(one).not.toEqual(two);
  });

  it("generates the profile and preview bubbles", () => {
    expect(createBubbles(PROFILE_BUBBLE_COUNT)).toHaveLength(
      PROFILE_BUBBLE_COUNT,
    );
    expect(createBubbles(PREVIEW_BUBBLE_COUNT)).toHaveLength(
      PREVIEW_BUBBLE_COUNT,
    );
  });
});
