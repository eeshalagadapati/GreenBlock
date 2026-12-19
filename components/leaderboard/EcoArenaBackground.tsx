export function EcoArenaBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#F8F4FC] select-none"
    >
      {/* Hero purple-to-lavender-to-pink atmospheric backdrop fading cleanly into #F8F4FC */}
      <div
        className="absolute inset-x-0 top-0 h-[700px] sm:h-[750px]"
        style={{
          background:
            "linear-gradient(168deg, #49366E 0%, #5F458E 34%, #8F72C4 62%, #E8DCF7 83%, #FCE8F1 93%, #F8F4FC 100%)",
        }}
      />

      {/* Soft blurred lavender (#B8A1E3) and pink (#F5A9C8) gradient circles */}
      <div
        className="eco-animate-orb absolute -left-28 top-6 h-80 w-80 rounded-full opacity-75 blur-[95px]"
        style={{
          background:
            "radial-gradient(circle, rgba(245,169,200,0.55) 0%, rgba(184,161,227,0.28) 60%, transparent 100%)",
        }}
      />
      <div
        className="eco-animate-orb absolute -right-24 top-16 h-96 w-96 rounded-full opacity-75 blur-[110px]"
        style={{
          animationDelay: "2.8s",
          background:
            "radial-gradient(circle, rgba(184,161,227,0.6) 0%, rgba(245,169,200,0.3) 58%, transparent 100%)",
        }}
      />
      <div
        className="eco-animate-orb absolute -left-24 top-[620px] h-72 w-72 rounded-full opacity-65 blur-[95px]"
        style={{
          animationDelay: "4.6s",
          background:
            "radial-gradient(circle, rgba(184,161,227,0.45) 0%, rgba(245,169,200,0.22) 65%, transparent 100%)",
        }}
      />
      <div
        className="eco-animate-orb absolute -right-20 top-[760px] h-80 w-80 rounded-full opacity-65 blur-[105px]"
        style={{
          animationDelay: "1.6s",
          background:
            "radial-gradient(circle, rgba(245,169,200,0.45) 0%, rgba(184,161,227,0.25) 65%, transparent 100%)",
        }}
      />
      <div
        className="eco-animate-orb absolute bottom-24 left-12 h-64 w-64 rounded-full opacity-55 blur-[95px]"
        style={{
          animationDelay: "5.2s",
          background:
            "radial-gradient(circle, rgba(184,161,227,0.4) 0%, transparent 75%)",
        }}
      />

      {/* Soft podium stage glow + gentle golden spotlight behind 1st place */}
      <div
        className="absolute left-1/2 top-[300px] h-[350px] w-[min(92vw,860px)] -translate-x-1/2 rounded-full opacity-75 blur-[65px]"
        style={{
          background:
            "radial-gradient(circle, rgba(245,169,200,0.34) 0%, rgba(184,161,227,0.24) 48%, transparent 76%)",
        }}
      />
      <div
        className="eco-animate-gold-pulse absolute left-1/2 top-[265px] h-[230px] w-[250px] -translate-x-1/2 rounded-full blur-[55px]"
        style={{
          background:
            "radial-gradient(circle, rgba(255,209,102,0.42) 0%, rgba(255,209,102,0.12) 55%, transparent 75%)",
        }}
      />

      {/* Faint Trophy, Crown & Medal illustrations near the leaderboard heading (left & right margins) */}
      <svg
        viewBox="0 0 96 96"
        className="eco-animate-leaf absolute left-[3%] top-[86px] hidden h-20 w-20 text-[#FFD166]/20 drop-shadow-[0_10px_18px_rgba(73,54,110,0.22)] md:block lg:left-[6%] lg:h-24 lg:w-24"
        fill="none"
      >
        <path
          d="M28 20h40v22c0 11-9 20-20 20s-20-9-20-20V20Z"
          fill="currentColor"
          stroke="#FFFFFF"
          strokeOpacity="0.28"
          strokeWidth="2.5"
        />
        <path
          d="M28 26H18a8 8 0 0 0 0 16h10M68 26h10a8 8 0 0 1 0 16H68"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M48 62v14M34 78h28"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>

      {/* Faint Crown near heading right */}
      <svg
        viewBox="0 0 96 96"
        className="eco-animate-leaf-alt absolute right-[4%] top-[82px] hidden h-20 w-20 rotate-12 text-[#FFD166]/22 drop-shadow-[0_10px_18px_rgba(73,54,110,0.2)] md:block lg:right-[7%] lg:h-24 lg:w-24"
        style={{ animationDelay: "1.3s" }}
        fill="none"
      >
        <path
          d="M14 64 20 28l18 16 10-22 10 22 18-16 6 36H14Z"
          fill="currentColor"
          stroke="#F5A9C8"
          strokeOpacity="0.45"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <rect
          x="16"
          y="69"
          width="64"
          height="9"
          rx="4.5"
          fill="currentColor"
        />
      </svg>

      {/* Faint Medal near upper-right margin */}
      <svg
        viewBox="0 0 80 80"
        className="eco-animate-leaf-alt absolute right-[13%] top-[168px] hidden h-14 w-14 -rotate-12 text-[#F5A9C8]/25 lg:block"
        style={{ animationDelay: "2.4s" }}
        fill="none"
      >
        <path
          d="M26 10h10l4 18H30L26 10Zm18 0h10l-4 18H40l4-18Z"
          fill="#B8A1E3"
          fillOpacity="0.4"
        />
        <circle
          cx="40"
          cy="48"
          r="18"
          fill="#FFD166"
          fillOpacity="0.28"
          stroke="#FFFFFF"
          strokeOpacity="0.35"
          strokeWidth="2.5"
        />
        <path
          d="m40 38 2.8 5.6 6.2.9-4.5 4.4 1.1 6.1L40 52l-5.6 3 1.1-6.1-4.5-4.4 6.2-.9L40 38Z"
          fill="#FFFFFF"
          fillOpacity="0.35"
        />
      </svg>

      {/* Floating 3D-inspired leaves & tiny plants around page corners and side margins */}
      {/* Top-left 3D floating leaf */}
      <svg
        viewBox="0 0 64 64"
        className="eco-animate-leaf absolute left-2 top-32 h-12 w-12 drop-shadow-[0_10px_14px_rgba(73,54,110,0.28)] sm:left-6 sm:h-14 sm:w-14"
        fill="none"
      >
        <defs>
          <linearGradient id="eco3dLeafA" x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F5A9C8" stopOpacity="0.88" />
            <stop offset="55%" stopColor="#B8A1E3" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#49366E" stopOpacity="0.85" />
          </linearGradient>
        </defs>
        <path
          d="M52 10C30 10 14 23 12 46c17 3 34-6 39-22 1.6-5.1 1.7-9.7 1-14Z"
          fill="url(#eco3dLeafA)"
        />
        <path
          d="M12 48c10-10 22-21 36-33"
          stroke="#FFFFFF"
          strokeOpacity="0.55"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>

      {/* Top-right 3D tiny potted plant */}
      <svg
        viewBox="0 0 64 64"
        className="eco-animate-leaf-alt absolute right-2 top-[290px] h-12 w-12 drop-shadow-[0_12px_16px_rgba(73,54,110,0.22)] sm:right-6 sm:h-15 sm:w-15"
        style={{ animationDelay: "1.1s" }}
        fill="none"
      >
        <defs>
          <linearGradient id="eco3dPot" x1="20" y1="36" x2="46" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F5A9C8" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#B8A1E3" stopOpacity="0.9" />
          </linearGradient>
        </defs>
        <path d="M32 36V19" stroke="#FFD166" strokeOpacity="0.85" strokeWidth="2.6" strokeLinecap="round" />
        <path
          d="M32 23c-8-9-17-7-17 1 0 7 9 9 17-1ZM32 26c8-9 17-7 17 1 0 7-9 9-17-1Z"
          fill="#B8A1E3"
          fillOpacity="0.72"
          stroke="#FFFFFF"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
        <path
          d="M21 36h22l-3 18a4 4 0 0 1-4 3H28a4 4 0 0 1-4-3l-3-18Z"
          fill="url(#eco3dPot)"
          stroke="#FFFFFF"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
      </svg>

      {/* Mid-left tiny 3D sprout */}
      <svg
        viewBox="0 0 64 64"
        className="eco-animate-leaf absolute left-2 top-[760px] hidden h-12 w-12 opacity-65 drop-shadow-[0_10px_14px_rgba(73,54,110,0.16)] sm:block lg:left-6"
        style={{ animationDelay: "2.2s" }}
        fill="none"
      >
        <path d="M32 52V28" stroke="#49366E" strokeOpacity="0.45" strokeWidth="3" strokeLinecap="round" />
        <path
          d="M32 31c-10-12-21-9-20 1 1 9 12 10 20-1Z"
          fill="#B8A1E3"
          fillOpacity="0.75"
        />
        <path
          d="M32 27c10-12 21-9 20 1-1 9-12 10-20-1Z"
          fill="#F5A9C8"
          fillOpacity="0.8"
        />
        <ellipse cx="32" cy="53" rx="12" ry="3.5" fill="#B8A1E3" fillOpacity="0.35" />
      </svg>

      {/* Mid-right 3D floating leaf */}
      <svg
        viewBox="0 0 64 64"
        className="eco-animate-leaf-alt absolute right-3 top-[940px] hidden h-13 w-13 opacity-60 drop-shadow-[0_10px_14px_rgba(73,54,110,0.16)] sm:block lg:right-7"
        style={{ animationDelay: "3.1s" }}
        fill="none"
      >
        <path
          d="M14 14c20 0 35 12 37 33-15 3-31-5-36-20-1.3-4.3-1.4-8.8-1-13Z"
          fill="#B8A1E3"
          fillOpacity="0.7"
        />
        <path
          d="M50 48C40 38 29 28 17 18"
          stroke="#FFFFFF"
          strokeOpacity="0.65"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      {/* Bottom-left & Bottom-right corner 3D leaves */}
      <svg
        viewBox="0 0 64 64"
        className="eco-animate-leaf absolute bottom-24 left-2 h-11 w-11 opacity-60 drop-shadow-[0_8px_12px_rgba(73,54,110,0.15)] sm:left-6"
        style={{ animationDelay: "1.7s" }}
        fill="none"
      >
        <path
          d="M50 12C30 12 15 24 13 45c16 3 32-5 36-20 1.4-4.6 1.5-8.9 1-13Z"
          fill="#F5A9C8"
          fillOpacity="0.65"
        />
      </svg>
      <svg
        viewBox="0 0 64 64"
        className="eco-animate-leaf-alt absolute bottom-28 right-2 h-11 w-11 opacity-60 drop-shadow-[0_8px_12px_rgba(73,54,110,0.15)] sm:right-6"
        style={{ animationDelay: "3.8s" }}
        fill="none"
      >
        <path
          d="M14 12c20 0 35 12 37 33-16 3-32-5-36-20-1.4-4.6-1.5-8.9-1-13Z"
          fill="#B8A1E3"
          fillOpacity="0.65"
        />
      </svg>

      {/* Tiny floating 3D XP coins in outer margins */}
      <div
        className="eco-animate-leaf absolute left-[4%] top-[430px] hidden h-10 w-10 items-center justify-center rounded-full border-2 border-white/75 bg-gradient-to-br from-[#FFE599] via-[#FFD166] to-[#E5A93B] text-[10px] font-black tracking-tight text-[#49366E] opacity-80 shadow-[0_8px_18px_rgba(73,54,110,0.22)] md:flex"
        style={{ animationDelay: "0.6s" }}
      >
        XP
      </div>
      <div
        className="eco-animate-leaf-alt absolute right-[4%] top-[510px] hidden h-9 w-9 items-center justify-center rounded-full border-2 border-white/75 bg-gradient-to-br from-[#FFE599] via-[#FFD166] to-[#E5A93B] text-[9px] font-black tracking-tight text-[#49366E] opacity-75 shadow-[0_8px_18px_rgba(73,54,110,0.2)] md:flex"
        style={{ animationDelay: "2.1s" }}
      >
        XP
      </div>
      <div
        className="eco-animate-leaf absolute left-[2.5%] top-[1060px] hidden h-8 w-8 items-center justify-center rounded-full border-2 border-white/80 bg-gradient-to-br from-[#FFE599] via-[#FFD166] to-[#E5A93B] text-[9px] font-black text-[#49366E] opacity-65 shadow-[0_6px_14px_rgba(73,54,110,0.16)] lg:flex"
        style={{ animationDelay: "3.4s" }}
      >
        +XP
      </div>

      {/* Small golden stars (#FFD166), sparkles & glowing particles along outer edges */}
      <svg
        viewBox="0 0 24 24"
        className="eco-animate-sparkle absolute left-[12%] top-[72px] h-4 w-4 text-[#FFD166]/80"
        fill="currentColor"
      >
        <path d="M12 2L14.3 9.2L22 12L14.3 14.8L12 22L9.7 14.8L2 12L9.7 9.2L12 2Z" />
      </svg>
      <svg
        viewBox="0 0 24 24"
        className="eco-animate-sparkle absolute right-[13%] top-[64px] h-3.5 w-3.5 text-[#FFD166]/85"
        style={{ animationDelay: "0.9s" }}
        fill="currentColor"
      >
        <path d="M12 2L14.3 9.2L22 12L14.3 14.8L12 22L9.7 14.8L2 12L9.7 9.2L12 2Z" />
      </svg>
      <svg
        viewBox="0 0 24 24"
        className="eco-animate-sparkle absolute left-[6%] top-[240px] h-4 w-4 text-[#FFD166]/75"
        style={{ animationDelay: "1.5s" }}
        fill="currentColor"
      >
        <path d="m12 2 2.9 6.3 6.9.9-5 4.8 1.2 6.8L12 17.5 6 20.8l1.2-6.8-5-4.8 6.9-.9L12 2Z" />
      </svg>
      <svg
        viewBox="0 0 24 24"
        className="eco-animate-sparkle absolute right-[7%] top-[220px] h-3.5 w-3.5 text-[#FFD166]/80"
        style={{ animationDelay: "2.1s" }}
        fill="currentColor"
      >
        <path d="m12 2 2.9 6.3 6.9.9-5 4.8 1.2 6.8L12 17.5 6 20.8l1.2-6.8-5-4.8 6.9-.9L12 2Z" />
      </svg>
      <svg
        viewBox="0 0 24 24"
        className="eco-animate-sparkle absolute left-[4%] top-[610px] hidden h-3.5 w-3.5 text-[#FFD166]/70 sm:block"
        style={{ animationDelay: "1.2s" }}
        fill="currentColor"
      >
        <path d="M12 2L14.3 9.2L22 12L14.3 14.8L12 22L9.7 14.8L2 12L9.7 9.2L12 2Z" />
      </svg>
      <svg
        viewBox="0 0 24 24"
        className="eco-animate-sparkle absolute right-[4.5%] top-[690px] hidden h-4 w-4 text-[#F5A9C8]/80 sm:block"
        style={{ animationDelay: "0.5s" }}
        fill="currentColor"
      >
        <path d="M12 2L14.3 9.2L22 12L14.3 14.8L12 22L9.7 14.8L2 12L9.7 9.2L12 2Z" />
      </svg>

      {/* Subtle glowing particles */}
      <span className="eco-animate-sparkle absolute left-[16%] top-[185px] h-1.5 w-1.5 rounded-full bg-[#FFD166]/80 shadow-[0_0_8px_#FFD166]" />
      <span
        className="eco-animate-sparkle absolute right-[18%] top-[140px] h-1.5 w-1.5 rounded-full bg-[#F5A9C8]/85 shadow-[0_0_8px_#F5A9C8]"
        style={{ animationDelay: "1.1s" }}
      />
      <span
        className="eco-animate-sparkle absolute left-[9%] top-[360px] h-1.5 w-1.5 rounded-full bg-[#B8A1E3]/90 shadow-[0_0_8px_#B8A1E3]"
        style={{ animationDelay: "1.9s" }}
      />
      <span
        className="eco-animate-sparkle absolute right-[10%] top-[400px] h-1.5 w-1.5 rounded-full bg-[#FFD166]/75 shadow-[0_0_8px_#FFD166]"
        style={{ animationDelay: "0.7s" }}
      />

      {/* Subtle eco-city silhouette with trees & buildings near the bottom */}
      <svg
        viewBox="0 0 1440 200"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-32 w-full opacity-[0.14] sm:h-40"
      >
        {/* Soft rolling eco hills */}
        <path
          d="M0 155 Q260 112 520 148 T1040 138 T1440 154 L1440 200 L0 200 Z"
          fill="#B8A1E3"
        />

        {/* Stylized low-opacity eco-city skyline on left & right flanks */}
        <g fill="#49366E">
          <rect x="28" y="96" width="36" height="104" rx="5" />
          <rect x="72" y="72" width="44" height="128" rx="6" />
          <rect x="124" y="108" width="34" height="92" rx="5" />
          <rect x="210" y="116" width="30" height="84" rx="4" />

          <rect x="1195" y="114" width="32" height="86" rx="4" />
          <rect x="1240" y="88" width="42" height="112" rx="6" />
          <rect x="1292" y="68" width="46" height="132" rx="6" />
          <rect x="1348" y="102" width="38" height="98" rx="5" />
        </g>

        {/* Warm window dots */}
        <g fill="#FFD166" opacity="0.8">
          <rect x="82" y="88" width="6" height="8" rx="1.5" />
          <rect x="96" y="88" width="6" height="8" rx="1.5" />
          <rect x="82" y="106" width="6" height="8" rx="1.5" />
          <rect x="1302" y="84" width="6" height="8" rx="1.5" />
          <rect x="1316" y="84" width="6" height="8" rx="1.5" />
          <rect x="1302" y="102" width="6" height="8" rx="1.5" />
        </g>

        {/* Eco trees & canopies along the bottom */}
        <g fill="#49366E">
          <circle cx="178" cy="144" r="18" />
          <circle cx="196" cy="150" r="13" />
          <path d="M274 166 L292 114 L310 166 Z" />
          <circle cx="1152" cy="146" r="17" />
          <circle cx="1172" cy="152" r="13" />
          <path d="M1398 164 L1416 116 L1434 164 Z" />
        </g>

        {/* Foreground pastel wave */}
        <path
          d="M0 172 Q360 144 720 170 T1440 164 L1440 200 L0 200 Z"
          fill="#F5A9C8"
          opacity="0.45"
        />
      </svg>
    </div>
  );
}
