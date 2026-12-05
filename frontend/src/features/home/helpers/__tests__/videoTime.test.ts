import { formatVideoTime } from "@/features/home/helpers/videoTime";

describe("formatVideoTime", () => {
  it.each([
    [0, "0:00"],
    [5, "0:05"],
    [65.9, "1:05"],
    [600, "10:00"],
    [3599, "59:59"],
    [3661, "1:01:01"],
    [86_400, "24:00:00"],
  ])("formats %p seconds as %p", (seconds, expected) => {
    expect(formatVideoTime(seconds)).toBe(expected);
  });

  it.each([-1, Number.NaN, Number.POSITIVE_INFINITY])(
    "falls back to 0:00 for %p",
    (value) => {
      expect(formatVideoTime(value)).toBe("0:00");
    },
  );
});
