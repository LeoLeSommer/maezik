export type CloudWisp = {
  left: string;
  top: string;
  width: string;
  height: string;
  duration: string;
  delay: string;
  direction: "alternate" | "alternate-reverse";
};

const CARD_WISPS: readonly [CloudWisp, CloudWisp] = [
  {
    left: "4%",
    top: "58%",
    width: "54%",
    height: "42%",
    duration: "16s",
    delay: "-1.5s",
    direction: "alternate",
  },
  {
    left: "44%",
    top: "6%",
    width: "42%",
    height: "34%",
    duration: "21s",
    delay: "-6s",
    direction: "alternate-reverse",
  },
];

const PROFILE_WISPS: readonly [CloudWisp, CloudWisp] = [
  {
    left: "-8%",
    top: "62%",
    width: "64%",
    height: "34%",
    duration: "19s",
    delay: "-2s",
    direction: "alternate",
  },
  {
    left: "52%",
    top: "8%",
    width: "46%",
    height: "28%",
    duration: "24s",
    delay: "-7s",
    direction: "alternate-reverse",
  },
];

export function cardWisps(
  accentIndex: number,
): readonly [CloudWisp, CloudWisp] {
  const shift = Math.abs(Math.trunc(accentIndex)) % 6;

  return [
    { ...CARD_WISPS[0], delay: `-${(1.5 + shift * 0.4).toFixed(1)}s` },
    { ...CARD_WISPS[1], delay: `-${(6 + shift * 0.6).toFixed(1)}s` },
  ];
}

export function profileWisps(): readonly [CloudWisp, CloudWisp] {
  return PROFILE_WISPS;
}
