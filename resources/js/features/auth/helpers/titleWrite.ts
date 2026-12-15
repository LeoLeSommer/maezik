export type TitleChar = {
  char: string;
  delayMs: number;
  ink: number;
};

export type TitleWord = {
  chars: TitleChar[];
};

export type TitleWriting = {
  words: TitleWord[];
  endMs: number;
};

export const TITLE_CHAR_STEP_MS = 30;
export const TITLE_CHAR_DURATION_MS = 300;

const SPACE_PAUSE_MS = 60;
const PUNCTUATION_PAUSE_MS = 80;
const PUNCTUATION = /[,.;:!?…—–-]/;
const INK_START = 100;
const INK_END = 58;

export function splitTitleForWriting(text: string): TitleWriting {
  const trimmed = text.trim();

  if (!trimmed) {
    return { words: [], endMs: 0 };
  }

  const words = trimmed.split(/\s+/).map((word) => Array.from(word));
  const letterCount = words.reduce((count, word) => count + word.length, 0);
  let cursor = 0;
  let lastDelay = 0;
  let index = 0;
  const result: TitleWord[] = [];

  for (const word of words) {
    const chars: TitleChar[] = [];

    for (const char of word) {
      const progress = letterCount > 1 ? index / (letterCount - 1) : 1;
      const ink = Math.round(INK_START - progress * (INK_START - INK_END));

      lastDelay = cursor;
      chars.push({ char, delayMs: cursor, ink });

      cursor +=
        TITLE_CHAR_STEP_MS +
        (PUNCTUATION.test(char) ? PUNCTUATION_PAUSE_MS : 0);
      index += 1;
    }

    result.push({ chars });
    cursor += SPACE_PAUSE_MS;
  }

  return { words: result, endMs: lastDelay + TITLE_CHAR_DURATION_MS };
}
