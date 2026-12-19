export interface CategoryVisualTheme {
  readonly cardBaseClass: string;
  readonly cardSelectedClass: string;
  readonly illustrationBgClass: string;
  readonly selectedBadgeClass: string;
  readonly titleClass: string;
}

const DEFAULT_THEME: CategoryVisualTheme = {
  cardBaseClass:
    "border-emerald-200/90 bg-emerald-50/55 hover:border-emerald-400 hover:bg-emerald-50/85",
  cardSelectedClass:
    "border-emerald-700 bg-emerald-100/75 ring-2 ring-emerald-700/20 shadow-[var(--gb-shadow-sm)]",
  illustrationBgClass: "bg-emerald-100/70",
  selectedBadgeClass: "bg-emerald-700 text-white",
  titleClass: "text-emerald-950",
};

export function getCategoryVisualTheme(slug: string, iconKey: string): CategoryVisualTheme {
  const key = slug || iconKey;
  switch (key) {
    case "illegal_dumping":
    case "trash-2":
      return {
        cardBaseClass:
          "border-amber-200/90 bg-amber-50/60 hover:border-amber-400 hover:bg-amber-50/90",
        cardSelectedClass:
          "border-amber-600 bg-amber-100/75 ring-2 ring-amber-600/20 shadow-[var(--gb-shadow-sm)]",
        illustrationBgClass: "bg-amber-100/75",
        selectedBadgeClass: "bg-amber-600 text-white",
        titleClass: "text-amber-950",
      };
    case "water_pollution":
    case "droplets":
      return {
        cardBaseClass: "border-sky-200/90 bg-sky-50/60 hover:border-sky-400 hover:bg-sky-50/90",
        cardSelectedClass:
          "border-sky-600 bg-sky-100/75 ring-2 ring-sky-600/20 shadow-[var(--gb-shadow-sm)]",
        illustrationBgClass: "bg-sky-100/75",
        selectedBadgeClass: "bg-sky-600 text-white",
        titleClass: "text-sky-950",
      };
    case "air_odor_smoke":
    case "wind":
      return {
        cardBaseClass:
          "border-indigo-200/90 bg-indigo-50/55 hover:border-indigo-400 hover:bg-indigo-50/85",
        cardSelectedClass:
          "border-indigo-600 bg-indigo-100/70 ring-2 ring-indigo-600/20 shadow-[var(--gb-shadow-sm)]",
        illustrationBgClass: "bg-indigo-100/70",
        selectedBadgeClass: "bg-indigo-600 text-white",
        titleClass: "text-indigo-950",
      };
    case "blocked_drainage":
    case "waves":
      return {
        cardBaseClass: "border-teal-200/90 bg-teal-50/60 hover:border-teal-400 hover:bg-teal-50/90",
        cardSelectedClass:
          "border-teal-600 bg-teal-100/75 ring-2 ring-teal-600/20 shadow-[var(--gb-shadow-sm)]",
        illustrationBgClass: "bg-teal-100/75",
        selectedBadgeClass: "bg-teal-600 text-white",
        titleClass: "text-teal-950",
      };
    case "tree_green_cover_damage":
    case "trees":
      return DEFAULT_THEME;
    case "hazardous_waste":
    case "alert-triangle":
      return {
        cardBaseClass: "border-rose-200/90 bg-rose-50/60 hover:border-rose-400 hover:bg-rose-50/90",
        cardSelectedClass:
          "border-rose-600 bg-rose-100/75 ring-2 ring-rose-600/20 shadow-[var(--gb-shadow-sm)]",
        illustrationBgClass: "bg-rose-100/75",
        selectedBadgeClass: "bg-rose-600 text-white",
        titleClass: "text-rose-950",
      };
    default:
      return DEFAULT_THEME;
  }
}

export function CategoryIllustration({
  slug,
  iconKey,
  className = "h-24 w-full",
}: {
  slug: string;
  iconKey: string;
  className?: string;
}) {
  const key = slug || iconKey;

  if (key === "illegal_dumping" || key === "trash-2") {
    return (
      <svg viewBox="0 0 220 96" fill="none" aria-hidden="true" className={className}>
        <ellipse cx="110" cy="82" rx="82" ry="7" fill="#D97706" fillOpacity="0.18" />
        <rect x="44" y="42" width="46" height="36" rx="6" fill="#F59E0B" fillOpacity="0.28" />
        <path d="M52 44H82L79 76H55L52 44Z" fill="#B45309" fillOpacity="0.82" />
        <rect x="49" y="37" width="36" height="6" rx="3" fill="#92400E" />
        <path
          d="M98 76C101 58 114 48 128 50C142 52 152 60 156 76H98Z"
          fill="#D97706"
          fillOpacity="0.85"
        />
        <rect
          x="115"
          y="60"
          width="22"
          height="14"
          rx="3"
          transform="rotate(-12 115 60)"
          fill="#FCD34D"
        />
        <rect
          x="148"
          y="63"
          width="24"
          height="13"
          rx="3"
          transform="rotate(9 148 63)"
          fill="#F59E0B"
        />
        <circle cx="136" cy="40" r="5" fill="#92400E" fillOpacity="0.6" />
        <circle cx="152" cy="46" r="3.5" fill="#92400E" fillOpacity="0.45" />
      </svg>
    );
  }

  if (key === "water_pollution" || key === "droplets") {
    return (
      <svg viewBox="0 0 220 96" fill="none" aria-hidden="true" className={className}>
        <rect x="26" y="54" width="168" height="28" rx="14" fill="#0284C7" fillOpacity="0.18" />
        <path
          d="M36 62C50 56 64 68 78 62C92 56 106 68 120 62C134 56 148 68 162 62C174 57 182 64 186 64"
          stroke="#0284C7"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M46 73C60 67 74 79 88 73C102 67 116 79 130 73C144 67 158 79 172 73"
          stroke="#0369A1"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeOpacity="0.7"
        />
        <rect x="28" y="24" width="44" height="18" rx="4" fill="#475569" />
        <rect x="66" y="21" width="8" height="24" rx="2" fill="#334155" />
        <path d="M74 34C87 34 90 46 88 58" stroke="#0EA5E9" strokeWidth="7" strokeLinecap="round" />
        <ellipse cx="122" cy="59" rx="18" ry="6" fill="#0369A1" fillOpacity="0.32" />
        <path
          d="M152 24C152 24 162 35 162 41C162 46.5 157.5 51 152 51C146.5 51 142 46.5 142 41C142 35 152 24 152 24Z"
          fill="#0284C7"
          fillOpacity="0.85"
        />
      </svg>
    );
  }

  if (key === "air_odor_smoke" || key === "wind") {
    return (
      <svg viewBox="0 0 220 96" fill="none" aria-hidden="true" className={className}>
        <ellipse cx="110" cy="82" rx="76" ry="6" fill="#4F46E5" fillOpacity="0.14" />
        <path d="M54 80L62 42H78L86 80H54Z" fill="#4338CA" fillOpacity="0.85" />
        <rect x="60" y="38" width="20" height="5" rx="2" fill="#312E81" />
        <circle cx="88" cy="30" r="9" fill="#6366F1" fillOpacity="0.38" />
        <circle cx="104" cy="24" r="12" fill="#6366F1" fillOpacity="0.32" />
        <circle cx="126" cy="22" r="14" fill="#4F46E5" fillOpacity="0.24" />
        <circle cx="148" cy="26" r="10" fill="#6366F1" fillOpacity="0.2" />
        <path
          d="M96 48H156C163 48 166 40 160 36"
          stroke="#4F46E5"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M104 60H170C177 60 180 68 173 72"
          stroke="#6366F1"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeOpacity="0.75"
        />
      </svg>
    );
  }

  if (key === "blocked_drainage" || key === "waves") {
    return (
      <svg viewBox="0 0 220 96" fill="none" aria-hidden="true" className={className}>
        <rect x="36" y="54" width="148" height="24" rx="8" fill="#0D9488" fillOpacity="0.22" />
        <rect x="70" y="42" width="80" height="22" rx="4" fill="#115E59" />
        <line
          x1="84"
          y1="45"
          x2="84"
          y2="61"
          stroke="#CCFBF1"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <line
          x1="98"
          y1="45"
          x2="98"
          y2="61"
          stroke="#CCFBF1"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <line
          x1="112"
          y1="45"
          x2="112"
          y2="61"
          stroke="#CCFBF1"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <line
          x1="126"
          y1="45"
          x2="126"
          y2="61"
          stroke="#CCFBF1"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <ellipse cx="102" cy="44" rx="14" ry="7" fill="#F59E0B" fillOpacity="0.85" />
        <ellipse cx="122" cy="46" rx="12" ry="6" fill="#0F766E" fillOpacity="0.9" />
        <path
          d="M44 70C62 64 78 76 96 70C114 64 130 76 148 70C160 66 170 72 178 70"
          stroke="#0D9488"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (key === "tree_green_cover_damage" || key === "trees") {
    return (
      <svg viewBox="0 0 220 96" fill="none" aria-hidden="true" className={className}>
        <ellipse cx="110" cy="82" rx="80" ry="6" fill="#15803D" fillOpacity="0.18" />
        <path d="M72 80V44H86V80H72Z" fill="#78350F" />
        <circle cx="79" cy="36" r="20" fill="#16A34A" fillOpacity="0.85" />
        <circle cx="65" cy="44" r="13" fill="#22C55E" fillOpacity="0.85" />
        <circle cx="94" cy="44" r="13" fill="#15803D" fillOpacity="0.85" />
        <path d="M128 80L132 58H148L152 80H128Z" fill="#78350F" />
        <ellipse cx="140" cy="58" rx="8" ry="3" fill="#FDE68A" />
        <path d="M148 64L172 72" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
        <circle cx="168" cy="64" r="8" fill="#4ADE80" fillOpacity="0.7" />
      </svg>
    );
  }

  // hazardous_waste / alert-triangle / default
  return (
    <svg viewBox="0 0 220 96" fill="none" aria-hidden="true" className={className}>
      <ellipse cx="110" cy="82" rx="76" ry="6" fill="#E11D48" fillOpacity="0.16" />
      <rect x="64" y="34" width="38" height="44" rx="5" fill="#BE123C" fillOpacity="0.86" />
      <rect x="74" y="27" width="18" height="7" rx="2" fill="#881337" />
      <line
        x1="78"
        y1="48"
        x2="88"
        y2="48"
        stroke="#FFE4E6"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line
        x1="83"
        y1="43"
        x2="83"
        y2="53"
        stroke="#FFE4E6"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M138 26L164 74H112L138 26Z"
        fill="#FB7185"
        fillOpacity="0.9"
        stroke="#9F1239"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <rect x="136.5" y="42" width="3" height="16" rx="1.5" fill="#881337" />
      <circle cx="138" cy="64" r="2.2" fill="#881337" />
    </svg>
  );
}
