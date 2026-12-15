import {
  EMPTY_PROFILE,
  getProfileInitials,
  trimProfileText,
} from "@/features/home/helpers/profile";

describe("getProfileInitials", () => {
  it("returns an empty string for a blank or whitespace name", () => {
    expect(getProfileInitials("")).toBe("");
    expect(getProfileInitials("   ")).toBe("");
  });

  it("returns up to two characters for a single word", () => {
    expect(getProfileInitials("Léa")).toBe("LÉ");
    expect(getProfileInitials("A")).toBe("A");
  });

  it("returns the first and last initials for a multi-word name with extra spaces", () => {
    expect(getProfileInitials("  Léa   Marie  Le Sommer ")).toBe("LS");
  });

  it("does not split emoji surrogate pairs", () => {
    expect(getProfileInitials("😀😀😀")).toBe("😀😀");
    expect(getProfileInitials("🦊 Léa")).toBe("🦊L");
  });
});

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
