"use client";

import Link from "next/link";
import type { CommunityCardItem } from "@shared/types/profile";

interface CommunityCornerProps {
  cards: readonly CommunityCardItem[];
}

function CardIcon({ name }: { name: CommunityCardItem["iconName"] }) {
  switch (name) {
    case "trophy":
      return <span aria-hidden="true">🏆</span>;
    case "leaf":
      return <span aria-hidden="true">🌿</span>;
    case "gift":
      return <span aria-hidden="true">🎁</span>;
    case "target":
      return <span aria-hidden="true">🎯</span>;
    case "handshake":
      return <span aria-hidden="true">🤝</span>;
    case "star":
      return <span aria-hidden="true">⭐</span>;
  }
}

export function CommunityCorner({ cards }: CommunityCornerProps) {
  return (
    <section aria-labelledby="community-corner-heading" className="space-y-5">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#10B981]">
            Community Corner
          </p>
          <h2
            id="community-corner-heading"
            className="text-xl font-extrabold tracking-tight text-[#14291D] sm:text-2xl"
          >
            ECOSPHERE – Together We Make a Difference
          </h2>
        </div>
        <p className="text-xs text-[#14291D]/65">
          Explore community modules & collaborative initiatives
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.id}
            href={card.route}
            className={`eco-card-3d group relative flex flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br ${card.gradient} p-6 text-white shadow-[0_16px_35px_-12px_rgba(20,83,45,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3E635] focus-visible:ring-offset-2`}
          >
            {/* Subtle glass highlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/10 blur-xl transition-transform duration-300 group-hover:scale-125"
            />

            <div>
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-2xl backdrop-blur-md ring-1 ring-white/25 transition-transform duration-300 group-hover:scale-110">
                  <CardIcon name={card.iconName} />
                </span>
                <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-[#A3E635] backdrop-blur-sm transition-transform group-hover:translate-x-0.5">
                  Explore →
                </span>
              </div>

              <h3 className="mt-5 text-base font-extrabold tracking-tight text-white">
                {card.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-white/85">
                {card.description}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
