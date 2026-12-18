import {
  advanceDropScheduler,
  createDrop,
  createDropScheduler,
  nextDropGap,
} from "@/themes/aquarelle/drops";
import { toAbsorbance } from "@/themes/aquarelle/palette";
import { AQUARELLE_PARAMS } from "@/themes/aquarelle/params";

const GAP_PARAMS = { ts: AQUARELLE_PARAMS.ts, gmin: 0.4, gmax: 7.9 };

function sequenceRandom(values: readonly number[]): () => number {
  let index = 0;

  return () => {
    const value = values[index % values.length];

    index += 1;

    return value;
  };
}

describe("aquarelle drop scheduler", () => {
  it("keeps every scheduled gap within the gmin and gmax bounds", () => {
    expect(nextDropGap(0.4, 7.9, () => 0)).toBe(0.4);
    expect(nextDropGap(0.4, 7.9, () => 1)).toBe(7.9);

    for (const value of [0, 0.1, 0.37, 0.5, 0.94, 0.999]) {
      const gap = nextDropGap(0.4, 7.9, () => value);

      expect(gap).toBeGreaterThanOrEqual(0.4);
      expect(gap).toBeLessThanOrEqual(7.9);
    }

    expect(nextDropGap(2, 2, () => 0.5)).toBe(2);
    expect(nextDropGap(3, 1, () => 0.5)).toBe(3);
  });

  it("accumulates dt times ts and spawns once the gap elapses", () => {
    const initial = createDropScheduler(() => 0, GAP_PARAMS);

    expect(initial.gap).toBe(0);
    expect(initial.nextGap).toBe(0.4);

    const first = advanceDropScheduler(initial, 0.1, GAP_PARAMS, () => 0);

    expect(first.drop).toBe(false);
    expect(first.state.gap).toBeCloseTo(0.3);
    expect(first.state.nextGap).toBe(0.4);

    const second = advanceDropScheduler(first.state, 0.1, GAP_PARAMS, () => 0);

    expect(second.drop).toBe(true);
    expect(second.state.gap).toBe(0);
    expect(second.state.nextGap).toBe(0.4);
  });

  it("schedules the next gap after a drop inside the bounds", () => {
    const random = sequenceRandom([0, 0, 0.5]);
    const initial = createDropScheduler(random, GAP_PARAMS);
    const advanced = advanceDropScheduler(initial, 100, GAP_PARAMS, () => 0.5);

    expect(advanced.drop).toBe(true);
    expect(advanced.state.nextGap).toBeCloseTo(0.4 + 0.5 * 7.5);

    const small = advanceDropScheduler(initial, 0, GAP_PARAMS, () => 0);

    expect(small.drop).toBe(false);
    expect(small.state.nextGap).toBeGreaterThanOrEqual(GAP_PARAMS.gmin);
    expect(small.state.nextGap).toBeLessThanOrEqual(GAP_PARAMS.gmax);
  });
});

describe("aquarelle drop", () => {
  it("creates a drop with the mockup geometry and absorbance pigments", () => {
    const pigments = ["#7D6399", "#B97B6A"];
    const random = sequenceRandom([0.5, 0.25, 0.5, 0.5, 0.25]);
    const drop = createDrop(0.5, 0.25, 360, pigments, AQUARELLE_PARAMS, random);
    const radiusNorm = 0.58 + 0.5 * (1 - 0.58);
    const r0 = radiusNorm * 0.07;

    expect(drop.x).toBe(180);
    expect(drop.y).toBe(90);
    expect(drop.r).toBeCloseTo(r0 * 360);
    expect(drop.Rm).toBeCloseTo(radiusNorm * 360 * 1.4);
    expect(drop.A).toBeCloseTo(
      AQUARELLE_PARAMS.thr * (radiusNorm / r0) ** 2 * 1.4,
    );
    expect(drop.sd).toBeCloseTo(5);
    expect(drop.dx ** 2 + drop.dy ** 2).toBeCloseTo((r0 * 360 * 2.4) ** 2);
    expect(drop.ca).toEqual(toAbsorbance(pigments[1]));
    expect(drop.cb).toEqual(toAbsorbance(pigments[0]));

    for (const channel of [...drop.ca, ...drop.cb]) {
      expect(channel).toBeGreaterThanOrEqual(0);
      expect(channel).toBeLessThanOrEqual(1);
    }
  });

  it("falls back to an empty pigment pair when no wash is available", () => {
    const drop = createDrop(0.5, 0.5, 360, [], AQUARELLE_PARAMS, () => 0.5);

    expect(drop.ca).toEqual([0, 0, 0]);
    expect(drop.cb).toEqual([0, 0, 0]);
  });
});
