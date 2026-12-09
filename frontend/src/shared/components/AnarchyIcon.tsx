import type { SVGProps } from "react";

export default function AnarchyIcon(props: SVGProps<SVGSVGElement>) {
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
      <path d="M12 5.4 8.4 18.6" />
      <path d="M12 5.4l3.6 13.2" />
      <path d="M1.6 13.6h20.8" />
    </svg>
  );
}
