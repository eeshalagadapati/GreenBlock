import type { SVGProps } from "react";

export function LeafMarkIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M18.8 4.4c-4.7-.5-8.9.9-11.2 4.1-2 2.8-2.1 6.3-.9 8.7l3.2-3.2c.4-.4 1-.4 1.4 0s.4 1 0 1.4L8.1 18.6c2.4 1.1 5.8.8 8.3-1.4 3.1-2.6 4.1-6.9 3.6-11.6-.1-.6-.6-1.1-1.2-1.2Z" />
      <path d="M5.7 19.7c-.4-.4-.4-1 0-1.4l2.4-2.4c.4-.4 1-.4 1.4 0s.4 1 0 1.4l-2.4 2.4c-.4.4-1 .4-1.4 0Z" />
    </svg>
  );
}
