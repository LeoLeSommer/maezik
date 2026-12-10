import {
  clamp,
  getCoverSize,
  getPanLimit,
} from "@/features/home/helpers/imageCrop";

describe("clamp", () => {
  it("keeps values inside the range", () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-5, 0, 10)).toBe(0);
    expect(clamp(15, 0, 10)).toBe(10);
  });
});

describe("getCoverSize", () => {
  it("covers a square frame with a landscape image", () => {
    expect(getCoverSize(2, 100, 100)).toEqual({ width: 200, height: 100 });
  });

  it("covers a square frame with a portrait image", () => {
    expect(getCoverSize(0.5, 100, 100)).toEqual({ width: 100, height: 200 });
  });

  it("fills the frame when the aspect ratio matches", () => {
    expect(getCoverSize(1, 100, 100)).toEqual({ width: 100, height: 100 });
    expect(getCoverSize(2, 200, 100)).toEqual({ width: 200, height: 100 });
  });

  it("treats a missing aspect ratio as square", () => {
    expect(getCoverSize(0, 100, 100)).toEqual({ width: 100, height: 100 });
  });

  it("keeps empty frames empty", () => {
    expect(getCoverSize(2, 0, 100)).toEqual({ width: 0, height: 100 });
    expect(getCoverSize(2, 100, 0)).toEqual({ width: 100, height: 0 });
  });
});

describe("getPanLimit", () => {
  it("returns the available overflow at scale 1", () => {
    expect(getPanLimit(200, 100, 1)).toBe(50);
    expect(getPanLimit(100, 100, 1)).toBe(0);
  });

  it("grows with the zoom level", () => {
    expect(getPanLimit(200, 100, 1.5)).toBe(100);
    expect(getPanLimit(200, 100, 4)).toBe(350);
  });

  it("never returns a negative limit", () => {
    expect(getPanLimit(80, 100, 0.5)).toBe(0);
    expect(getPanLimit(0, 100, 1)).toBe(0);
  });
});
