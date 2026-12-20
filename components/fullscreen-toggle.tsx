"use client";

interface FullscreenToggleProps {
  isSupported: boolean;
  isFullscreen: boolean;
  onToggle: () => void;
  tone?: "light" | "dark";
  className?: string;
}

export function FullscreenToggle({
  isSupported,
  isFullscreen,
  onToggle,
  tone = "light",
  className = "",
}: FullscreenToggleProps) {
  if (!isSupported) {
    return null;
  }

  const label = isFullscreen ? "Exit full screen" : "Enter full screen";

  const surfaceClass =
    tone === "dark"
      ? "border-white/25 bg-[#111314]/80 text-white hover:bg-[#111314]"
      : "border-[#d6dad2] bg-white/95 text-[#111314] hover:bg-[#f1f3ee]";

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      aria-pressed={isFullscreen}
      title={label}
      className={`pointer-events-auto inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border shadow-sm backdrop-blur-sm transition-colors sm:h-10 sm:w-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 ${surfaceClass} ${className}`}
    >
      {isFullscreen ? (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="h-[18px] w-[18px]"
        >
          <path d="M8 3v3a2 2 0 0 1-2 2H3" />
          <path d="M21 8h-3a2 2 0 0 1-2-2V3" />
          <path d="M3 16h3a2 2 0 0 1 2 2v3" />
          <path d="M16 21v-3a2 2 0 0 1 2-2h3" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="h-[18px] w-[18px]"
        >
          <path d="M8 3H5a2 2 0 0 0-2 2v3" />
          <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
          <path d="M3 16v3a2 2 0 0 0 2 2h3" />
          <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
        </svg>
      )}
    </button>
  );
}
