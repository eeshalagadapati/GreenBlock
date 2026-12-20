import Image from "next/image";

interface GreenblockLogoProps {
  /** Height class controlling proportional scaling (aspect ratio 1479:400 preserved). */
  className?: string;
  /** Wraps the image in its native #F7F8F2 surface so it remains crisp on dark backgrounds. */
  surface?: "light" | "none";
  /** Marks above-the-fold logos for eager loading. */
  priority?: boolean;
}

/**
 * Single source of truth for the GreenBlock brand logo using public/greenblock-logo.png.
 * Preserves the image's exact proportions and colors without redrawing or cropping.
 */
export function GreenblockLogo({
  className = "h-11",
  surface = "light",
  priority = false,
}: GreenblockLogoProps) {
  const image = (
    <Image
      src="/greenblock-logo.png"
      alt="GreenBlock — Neighbourhoods, growing together"
      width={1479}
      height={400}
      priority={priority}
      className={`${className} w-auto max-w-full object-contain`}
    />
  );

  if (surface === "none") {
    return image;
  }

  return (
    <span className="inline-flex max-w-full shrink-0 items-center rounded-xl bg-[#F7F8F2] px-2 py-1 shadow-sm ring-1 ring-black/5">
      {image}
    </span>
  );
}
