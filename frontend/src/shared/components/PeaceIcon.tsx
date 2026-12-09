import type { SVGProps } from "react";

export default function PeaceIcon(props: SVGProps<SVGSVGElement>) {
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
      <circle cx="12" cy="12" r="9.2" />
      <path d="M12 2.8v18.4" />
      <path d="m12 12-6.4 4.7" />
      <path d="m12 12 6.4 4.7" />
    </svg>
  );
}
