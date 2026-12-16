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

export function hslToHex(
  hue: number,
  saturation: number,
  lightness: number,
): string {
  const h = normalizeHue(hue) / 360;
  const s = clampPercent(saturation) / 100;
  const l = clampPercent(lightness) / 100;

  if (s === 0) {
    const channel = l * MAX_CHANNEL;
    return rgbToHex({ r: channel, g: channel, b: channel });
  }

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const channel = (offset: number): number => {
    const t = ((offset % 1) + 1) % 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };

  return rgbToHex({
    r: channel(h + 1 / 3) * MAX_CHANNEL,
    g: channel(h) * MAX_CHANNEL,
    b: channel(h - 1 / 3) * MAX_CHANNEL,
  });
}

export function hexToHue(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const red = r / MAX_CHANNEL;
  const green = g / MAX_CHANNEL;
  const blue = b / MAX_CHANNEL;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;

  if (delta === 0) {
    return 0;
  }

  let hue: number;
  if (max === red) {
    hue = ((green - blue) / delta) % 6;
  } else if (max === green) {
    hue = (blue - red) / delta + 2;
  } else {
    hue = (red - green) / delta + 4;
  }

  return normalizeHue(Math.round(hue * 60));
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

function clampPercent(value: number): number {
  return Math.min(100, Math.max(0, value));
}

function normalizeHue(hue: number): number {
  return ((hue % 360) + 360) % 360;
}
