"use client";

import { SAKURA_BRANCH_PROFILE } from "./palette";

export default function SakuraProfileDecoration() {
  return (
    <span aria-hidden className="theme-sakura-deco theme-sakura-profile-deco">
      <img alt="" src={SAKURA_BRANCH_PROFILE} />
    </span>
  );
}
