import { profileWisps } from "@/themes/cloud/wisps";

const PERCENT = /^-?\d+(\.\d+)?%$/;

describe("cloud wisps", () => {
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
