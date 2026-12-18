"use client";

import { profileWisps } from "./wisps";

export default function CloudProfileDecoration() {
  return (
    <span aria-hidden className="theme-cloud-deco theme-cloud-profile-deco">
      <span className="theme-cloud-sun theme-cloud-sun-s1" />
      <span className="theme-cloud-sun theme-cloud-sun-s2" />
      {profileWisps().map((wisp, index) => (
        <span
          className="theme-cloud-wisp"
          key={index}
          style={{
            left: wisp.left,
            top: wisp.top,
            width: wisp.width,
            height: wisp.height,
            animationDirection: wisp.direction,
            animationDuration: wisp.duration,
            animationDelay: wisp.delay,
          }}
        />
      ))}
    </span>
  );
}
