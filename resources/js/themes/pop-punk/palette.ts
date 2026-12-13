import type { NeutralColors } from "@/themes/themeTypes";

export const POP_PUNK_COLORS = {
  ink: "#0F0D14",
  paper: "#FFFFFF",
  pink: "#FF2D8A",
  yellow: "#FFE600",
  red: "#F02E2E",
  steel: "#9A97AD",
  violet: "#6E3BD9",
} as const;

export type PopPunkScheme = readonly [
  outer: string,
  inner: string,
  core: string,
];

export const POP_PUNK_SCHEMES = {
  riot: [POP_PUNK_COLORS.pink, POP_PUNK_COLORS.paper, POP_PUNK_COLORS.yellow],
  acid: [POP_PUNK_COLORS.yellow, POP_PUNK_COLORS.pink, POP_PUNK_COLORS.paper],
  blood: [POP_PUNK_COLORS.red, POP_PUNK_COLORS.paper, POP_PUNK_COLORS.yellow],
  ghost: [POP_PUNK_COLORS.paper, POP_PUNK_COLORS.pink, POP_PUNK_COLORS.yellow],
  fumes: [POP_PUNK_COLORS.steel, POP_PUNK_COLORS.paper, POP_PUNK_COLORS.pink],
  vandal: [POP_PUNK_COLORS.paper, POP_PUNK_COLORS.yellow, POP_PUNK_COLORS.red],
  scream: [POP_PUNK_COLORS.pink, POP_PUNK_COLORS.yellow, POP_PUNK_COLORS.paper],
  static: [POP_PUNK_COLORS.paper, POP_PUNK_COLORS.steel, POP_PUNK_COLORS.pink],
  venom: [POP_PUNK_COLORS.violet, POP_PUNK_COLORS.paper, POP_PUNK_COLORS.pink],
  hazard: [POP_PUNK_COLORS.yellow, POP_PUNK_COLORS.paper, POP_PUNK_COLORS.red],
} as const satisfies Record<string, PopPunkScheme>;

export type PopPunkSchemeId = keyof typeof POP_PUNK_SCHEMES;

export const POP_PUNK_NEUTRALS = {
  background: "#0E0C13",
  foreground: "#F6F2F4",
  card: "#17141D",
  muted: "#221E2A",
  mutedForeground: "#A49DAE",
  border: "#2E2938",
  destructive: "#FF4D5E",
  shadow: "#000000",
} as const satisfies NeutralColors;
