import {
  splitTitleForWriting,
  TITLE_CHAR_DURATION_MS,
} from "@/features/auth/helpers/titleWrite";

describe("splitTitleForWriting", () => {
  it("splits the title into spaced words of characters", () => {
    const { words, endMs } = splitTitleForWriting("Connectez-vous");

    expect(words.map((word) => word.chars.map((c) => c.char).join(""))).toEqual(
      ["Connectez-vous"],
    );
    expect(words[0].chars[0].delayMs).toBe(0);
    const lastDelay = words[0].chars.at(-1)?.delayMs ?? 0;
    expect(endMs).toBe(lastDelay + TITLE_CHAR_DURATION_MS);
  });

  it("keeps the words separate for multi-word titles", () => {
    const { words } = splitTitleForWriting("Your story starts here");

    expect(words.map((word) => word.chars.map((c) => c.char).join(""))).toEqual(
      ["Your", "story", "starts", "here"],
    );
  });

  it("fades the ink from the first to the last letter", () => {
    const { words } = splitTitleForWriting("Hello");
    const { chars } = words[0];

    expect(chars[0].ink).toBeGreaterThan(chars.at(-1)?.ink ?? 0);
  });

  it("pauses longer after punctuation and a space", () => {
    const { words } = splitTitleForWriting("Hi, you");
    const [first, second] = words;
    const lastLetterDelay = first.chars.at(-1)?.delayMs ?? 0;
    const nextWordDelay = second.chars[0].delayMs;

    expect(nextWordDelay - lastLetterDelay).toBeGreaterThan(30);
  });

  it("returns nothing for a blank title", () => {
    expect(splitTitleForWriting("   ")).toEqual({ words: [], endMs: 0 });
  });
});
