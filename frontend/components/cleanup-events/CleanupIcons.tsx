import type { SVGProps } from "react";
import type { CleanupCategory } from "@shared/types/cleanup-events";

type IconProps = SVGProps<SVGSVGElement>;

export function SparklesIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
      <path d="M20 3v4" />
      <path d="M22 5h-4" />
      <path d="M4 17v2" />
      <path d="M5 18H3" />
    </svg>
  );
}

export function CalendarHeartIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M3 10h18" />
      <path d="M12 18.2s-3.2-2-3.2-4a1.8 1.8 0 0 1 3.2-1.1 1.8 1.8 0 0 1 3.2 1.1c0 2-3.2 4-3.2 4Z" />
    </svg>
  );
}

export function MegaphoneIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="m3 11 18-5v12L3 14v-3z" />
      <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
    </svg>
  );
}

export function ScaleBagIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
      <path d="M3 6h18" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}

export function StarBoltIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}

export function QrCodeIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <rect width="5" height="5" x="3" y="3" rx="1" />
      <rect width="5" height="5" x="16" y="3" rx="1" />
      <rect width="5" height="5" x="3" y="16" rx="1" />
      <path d="M21 16h-3a2 2 0 0 0-2 2v3" />
      <path d="M21 21v.01" />
      <path d="M12 7v3a2 2 0 0 1-2 2H7" />
      <path d="M3 12h.01" />
      <path d="M12 3h.01" />
      <path d="M12 16v.01" />
      <path d="M16 12h1" />
      <path d="M21 12v.01" />
      <path d="M12 21v-1" />
    </svg>
  );
}

export function CameraIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
      <circle cx="12" cy="13" r="3" />
    </svg>
  );
}

export function ShareIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" x2="15.42" y1="13.51" y2="17.49" />
      <line x1="15.41" x2="8.59" y1="6.51" y2="10.49" />
    </svg>
  );
}

export function EditIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M12 20h9" />
      <path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z" />
    </svg>
  );
}

export function TrashCancelIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m15 9-6 6" />
      <path d="m9 9 6 6" />
    </svg>
  );
}

export function CategoryPoster({
  category,
  posterImageUrl,
  alt,
  className = "h-40 w-full",
}: {
  category: CleanupCategory;
  posterImageUrl?: string;
  alt: string;
  className?: string;
}) {
  if (posterImageUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={posterImageUrl}
        alt={alt}
        className={`${className} object-cover`}
      />
    );
  }

  const palette: Record<
    CleanupCategory,
    { bg: string; accent: string; secondary: string; glyph: string }
  > = {
    "Street Cleanup": {
      bg: "from-[#49366E] via-[#6B4E9B] to-[#F5A9C8]",
      accent: "#FFD166",
      secondary: "#B8A1E3",
      glyph: "STREET SWEEP",
    },
    "Park Cleanup": {
      bg: "from-[#5A3F87] via-[#8F6BC8] to-[#F5A9C8]",
      accent: "#FFD166",
      secondary: "#FCE7F3",
      glyph: "PARK RENEWAL",
    },
    "Lake/River Cleanup": {
      bg: "from-[#49366E] via-[#7A63B5] to-[#B8A1E3]",
      accent: "#FFD166",
      secondary: "#F5A9C8",
      glyph: "WATERWAYS CARE",
    },
    "Plastic Collection Drive": {
      bg: "from-[#673D7D] via-[#B46EA8] to-[#F5A9C8]",
      accent: "#FFD166",
      secondary: "#F8F4FC",
      glyph: "PLASTIC UPCYCLE",
    },
    "Campus Cleanup": {
      bg: "from-[#49366E] via-[#8D72C9] to-[#F5A9C8]",
      accent: "#FFD166",
      secondary: "#EDE9FE",
      glyph: "CAMPUS SQUAD",
    },
    "Community Waste Segregation Drive": {
      bg: "from-[#573A7E] via-[#9D77CE] to-[#F5A9C8]",
      accent: "#FFD166",
      secondary: "#FDE68A",
      glyph: "SORT TOGETHER",
    },
  };

  const style = palette[category];

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${style.bg} ${className}`}
      aria-label={alt}
    >
      {/* Decorative playful blobs & community cleanup shapes */}
      <svg
        viewBox="0 0 400 180"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        aria-hidden="true"
      >
        <circle cx="340" cy="36" r="68" fill={style.secondary} opacity="0.22" />
        <circle cx="62" cy="150" r="54" fill={style.accent} opacity="0.22" />
        <path
          d="M0 142 Q105 98 205 135 T400 118 L400 180 L0 180 Z"
          fill="#FFFFFF"
          opacity="0.14"
        />
        {/* Teamwork & bin illustration */}
        <g transform="translate(278, 52)" opacity="0.9">
          <rect
            x="0"
            y="20"
            width="44"
            height="54"
            rx="10"
            fill="#FFFFFF"
            opacity="0.22"
          />
          <rect
            x="-4"
            y="14"
            width="52"
            height="10"
            rx="5"
            fill={style.accent}
            opacity="0.95"
          />
          <circle cx="22" cy="48" r="10" fill={style.accent} opacity="0.35" />
          <path
            d="M17 48 l3.5 3.5 6.5-7"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </g>
        {/* Sparkles */}
        <circle cx="235" cy="44" r="4" fill={style.accent} opacity="0.85" />
        <circle cx="356" cy="110" r="3" fill="#FFFFFF" opacity="0.8" />
        <circle cx="48" cy="46" r="3.5" fill="#F5A9C8" opacity="0.9" />
      </svg>

      <div className="pointer-events-none absolute inset-x-4 bottom-3 flex items-center justify-between">
        <span className="rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-white backdrop-blur-md">
          {style.glyph}
        </span>
      </div>
    </div>
  );
}
