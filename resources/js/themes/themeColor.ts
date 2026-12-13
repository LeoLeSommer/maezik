export type Rgb = {
  r: number;
  g: number;
  b: number;
};

const HEX_PATTERN = /^#?([0-9a-f]{6})$/i;
const HEX_RADIX = 16;
const MAX_CHANNEL = 255;

export function hexToRgb(hex: string): Rgb {
  const match = HEX_PATTERN.exec(hex);

  if (!match) {
    throw new Error(`Invalid hex color: ${hex}`);
  }

  const value = Number.parseInt(match[1], HEX_RADIX);

  return {
    r: (value >> 16) & MAX_CHANNEL,
    g: (value >> 8) & MAX_CHANNEL,
    b: value & MAX_CHANNEL,
  };
}

export function rgbToHex({ r, g, b }: Rgb): string {
  return `#${toHexChannel(r)}${toHexChannel(g)}${toHexChannel(b)}`.toUpperCase();
}

export function toRgbTriplet(hex: string): string {
  const { r, g, b } = hexToRgb(hex);

  return `${r} ${g} ${b}`;
}

export function mixHex(from: string, to: string, amount: number): string {
  const ratio = clamp01(amount);
  const start = hexToRgb(from);
  const end = hexToRgb(to);

  return rgbToHex({
    r: start.r + (end.r - start.r) * ratio,
    g: start.g + (end.g - start.g) * ratio,
    b: start.b + (end.b - start.b) * ratio,
  });
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);

  return (
    0.2126 * linearizeChannel(r) +
    0.7152 * linearizeChannel(g) +
    0.0722 * linearizeChannel(b)
  );
}

export function contrastRatio(first: string, second: string): number {
  const firstLuminance = relativeLuminance(first);
  const secondLuminance = relativeLuminance(second);
  const lighter = Math.max(firstLuminance, secondLuminance);
  const darker = Math.min(firstLuminance, secondLuminance);

  return (lighter + 0.05) / (darker + 0.05);
}

export function pickContrastColor(background: string): string {
  return contrastRatio(background, INK) >= contrastRatio(background, PAPER)
    ? INK
    : PAPER;
}

const INK = "#14191B";
const PAPER = "#F7F6F2";

function toHexChannel(channel: number): string {
  return Math.round(clampChannel(channel)).toString(HEX_RADIX).padStart(2, "0");
}

function linearizeChannel(channel: number): number {
  const value = clampChannel(channel) / MAX_CHANNEL;

  return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function clampChannel(channel: number): number {
  return Math.min(MAX_CHANNEL, Math.max(0, channel));
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}
