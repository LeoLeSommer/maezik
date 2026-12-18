export type CloudWisp = {
  left: string;
  top: string;
  width: string;
  height: string;
  duration: string;
  delay: string;
  direction: "alternate" | "alternate-reverse";
};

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

export function profileWisps(): readonly [CloudWisp, CloudWisp] {
  return PROFILE_WISPS;
}
