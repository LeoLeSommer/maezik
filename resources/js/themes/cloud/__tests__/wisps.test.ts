import { cardWisps, profileWisps } from "@/themes/cloud/wisps";

const PERCENT = /^-?\d+(\.\d+)?%$/;
const DURATION = /^\d+(\.\d+)?s$/;

describe("cloud wisps", () => {
  it("returns two deterministic card wisps per accent index", () => {
    for (let accentIndex = 0; accentIndex < 6; accentIndex += 1) {
      const wisps = cardWisps(accentIndex);

      expect(wisps).toHaveLength(2);
      expect(cardWisps(accentIndex)).toEqual(wisps);

      for (const wisp of wisps) {
        expect(wisp.left).toMatch(PERCENT);
        expect(wisp.top).toMatch(PERCENT);
        expect(wisp.width).toMatch(PERCENT);
        expect(wisp.height).toMatch(PERCENT);
        expect(wisp.duration).toMatch(DURATION);
        expect(wisp.delay).toMatch(/^-?\d+(\.\d+)?s$/);
        expect(["alternate", "alternate-reverse"]).toContain(wisp.direction);
      }
    }

    expect(cardWisps(0).map((wisp) => wisp.duration)).toEqual(["16s", "21s"]);
  });

  it("returns the two profile wisps with their own timings", () => {
    const wisps = profileWisps();

    expect(wisps).toHaveLength(2);
    expect(profileWisps()).toEqual(wisps);
    expect(wisps.map((wisp) => wisp.duration)).toEqual(["19s", "24s"]);

    for (const wisp of wisps) {
      expect(wisp.left).toMatch(PERCENT);
      expect(wisp.top).toMatch(PERCENT);
      expect(wisp.width).toMatch(PERCENT);
      expect(wisp.height).toMatch(PERCENT);
    }
  });
});
