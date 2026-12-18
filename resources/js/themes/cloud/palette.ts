import type { NeutralColors } from "@/themes/themeTypes";

export const CLOUD_PRIMARY = "#8C5F1C";

export const CLOUD_NEUTRALS = {
  background: "#D9C49A",
  foreground: "#3A2E20",
  card: "#FFF8EA",
  muted: "#F2E7D2",
  mutedForeground: "#74624B",
  border: "#E2D2B4",
  destructive: "#A9564E",
  shadow: "#3A2E20",
} as const satisfies NeutralColors;

export const CLOUD_ACCENTS = [
  "#DBA53F",
  "#C97A4A",
  "#CF8E8E",
  "#A98AB0",
  "#A3A066",
  "#7F96A6",
] as const;

export const CLOUD_POSTER = "/textures/cloud-poster.webp";

export const CLOUD_VIDEO = {
  high: {
    mp4: "/textures/cloud-1080.mp4",
    webm: "/textures/cloud-1080.webm",
  },
  low: {
    mp4: "/textures/cloud-720.mp4",
    webm: "/textures/cloud-720.webm",
  },
} as const;

export const CLOUD_VEIL =
  "radial-gradient(120% 96% at 50% 40%, transparent 54%, rgb(40 26 10 / .32) 100%), radial-gradient(62% 52% at 20% 10%, rgb(255 228 174 / .30), transparent 70%), linear-gradient(180deg, rgb(255 244 222 / .16) 0%, rgb(255 240 214 / .06) 42%, rgb(58 40 16 / .18) 100%)";

export const CLOUD_CARD = {
  backgroundImage:
    "linear-gradient(168deg, #fffcf4 0%, #fff6e4 46%, #f8e8cc 100%)",
  borderRadius: "1.75rem",
  boxShadow:
    "0 26px 48px -30px rgb(42 28 13 / .64), 0 10px 22px -16px rgb(42 28 13 / .30), 0 0 0 1px color-mix(in srgb, var(--card-accent) 26%, #fff2dc), inset 0 1.5px 0 rgb(255 255 255 / .95)",
} as const;

export const CLOUD_PREVIEW = {
  backgroundPosition: "50% 44%",
  cardBackground: CLOUD_NEUTRALS.card,
  cardShadow:
    "0 8px 30px -16px rgb(42 28 13 / .75), 0 0 0 1px rgb(219 165 63 / .45)",
} as const;
