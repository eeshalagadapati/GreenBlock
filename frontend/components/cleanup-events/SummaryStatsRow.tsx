import {
  CalendarHeartIcon,
  MegaphoneIcon,
  ScaleBagIcon,
  StarBoltIcon,
} from "./CleanupIcons";

interface SummaryStatsRowProps {
  eventsJoined: number;
  eventsOrganized: number;
  totalWasteCollectedKg: number;
  xpEarned: number;
}

export function SummaryStatsRow({
  eventsJoined,
  eventsOrganized,
  totalWasteCollectedKg,
  xpEarned,
}: SummaryStatsRowProps) {
  const cards = [
    {
      id: "joined",
      label: "Events Joined",
      value: String(eventsJoined),
      hint: "Active & past RSVPs",
      Icon: CalendarHeartIcon,
      cardBg: "bg-gradient-to-br from-white via-[#FFF5FA] to-[#FCE7F3]",
      iconBg: "bg-[#F5A9C8]/35 text-[#49366E]",
      border: "border-[#F5A9C8]/60",
    },
    {
      id: "organized",
      label: "Events Organized",
      value: String(eventsOrganized),
      hint: "Led by you",
      Icon: MegaphoneIcon,
      cardBg: "bg-gradient-to-br from-white via-[#F6F2FD] to-[#EDE9FE]",
      iconBg: "bg-[#B8A1E3]/40 text-[#49366E]",
      border: "border-[#B8A1E3]/65",
    },
    {
      id: "waste",
      label: "Total Waste Collected",
      value: `${totalWasteCollectedKg} kg`,
      hint: "Verified community impact",
      Icon: ScaleBagIcon,
      cardBg: "bg-gradient-to-br from-white via-[#FFFBEB] to-[#FEF3C7]",
      iconBg: "bg-[#FFD166]/45 text-[#49366E]",
      border: "border-[#FFD166]/70",
    },
    {
      id: "xp",
      label: "XP Earned",
      value: `${xpEarned.toLocaleString("en-US")} XP`,
      hint: "Verified cleanup rewards",
      Icon: StarBoltIcon,
      cardBg: "bg-gradient-to-br from-white via-[#F8F4FC] to-[#F3E8FF]",
      iconBg: "bg-[#49366E] text-[#FFD166]",
      border: "border-[#49366E]/20",
    },
  ];

  return (
    <section
      aria-label="Your cleanup impact summary"
      className="mt-6 grid grid-cols-2 gap-3.5 lg:grid-cols-4 lg:gap-4"
    >
      {cards.map(({ id, label, value, hint, Icon, cardBg, iconBg, border }) => (
        <div
          key={id}
          className={`group rounded-3xl border ${border} ${cardBg} p-4 shadow-[0_12px_30px_-14px_rgba(73,54,110,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-14px_rgba(73,54,110,0.3)] sm:p-5`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#49366E]/80">{label}</span>
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105 ${iconBg}`}
            >
              <Icon className="h-4.5 w-4.5" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-black tracking-tight text-[#302744] sm:text-[1.75rem]">
            {value}
          </p>
          <p className="mt-0.5 text-[11px] font-semibold text-[#49366E]/65">
            {hint}
          </p>
        </div>
      ))}
    </section>
  );
}
