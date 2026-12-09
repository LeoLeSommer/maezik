import type { SVGProps } from "react";

const PETALS = [0, 60, 120, 180, 240, 300];

export default function FlowerIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.6}
      viewBox="0 0 24 24"
      {...props}
    >
      {PETALS.map((angle) => (
        <ellipse
          cx="12"
          cy="7.4"
          key={angle}
          rx="2"
          ry="3.4"
          transform={`rotate(${angle} 12 12)`}
        />
      ))}
      <circle cx="12" cy="12" r="2.2" />
    </svg>
  );
}
