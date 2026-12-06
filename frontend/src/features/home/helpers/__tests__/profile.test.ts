import {
  EMPTY_PROFILE,
  trimProfileText,
} from "@/features/home/helpers/profile";

describe("trimProfileText", () => {
  it("trims trailing whitespace on the name and description", () => {
    expect(
      trimProfileText({
        ...EMPTY_PROFILE,
        name: "Léa ",
        description: "Bonjour\n\n",
      }),
    ).toEqual({ name: "Léa", description: "Bonjour" });
  });

  it("keeps the avatar untouched", () => {
    const avatar = {
      uri: "file:///avatar.jpg",
      scale: 1,
      offsetX: 0,
      offsetY: 0,
    };
    const profile = { ...EMPTY_PROFILE, name: "Léa ", avatar };

    expect(trimProfileText(profile)).toEqual({
      ...profile,
      name: "Léa",
    });
  });

  it("returns the same object when nothing needs trimming", () => {
    const profile = { ...EMPTY_PROFILE, name: "Léa", description: "Bonjour" };

    expect(trimProfileText(profile)).toBe(profile);
  });
});
