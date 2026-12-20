export function EcoArenaBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Hero forest-to-emerald atmospheric gradient */}
      <div
        className="absolute inset-x-0 top-0 h-[690px] sm:h-[740px]"
        style={{
          background:
            "linear-gradient(168deg, #064E3B 0%, #14532D 38%, #0E6B47 68%, #DCFCE7 92%, #F0FDF4 100%)",
        }}
      />

      {/* Faint botanical grid/leaf pattern overlay in hero */}
      <svg
        className="absolute inset-x-0 top-0 h-[640px] w-full opacity-[0.07]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="eco-botanical-pattern"
            width="96"
            height="96"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M48 14C34 22 26 36 28 50c14-2 26-12 30-26 2-5 1-8-10-10Z"
              fill="none"
              stroke="#A3E635"
              strokeWidth="1.2"
            />
            <path
              d="M28 50c8-9 17-18 25-28"
              fill="none"
              stroke="#A3E635"
              strokeWidth="1"
            />
            <circle cx="80" cy="76" r="2.2" fill="#A3E635" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#eco-botanical-pattern)" />
      </svg>

      {/* Subtle blurred green & lime ambient light orbs */}
      <div className="eco-animate-orb absolute -left-24 top-12 h-80 w-80 rounded-full bg-[#10B981]/25 blur-[90px]" />
      <div
        className="eco-animate-orb absolute -right-20 top-24 h-96 w-96 rounded-full bg-[#A3E635]/20 blur-[110px]"
        style={{ animationDelay: "3s" }}
      />
      <div
        className="eco-animate-orb absolute left-1/3 top-[380px] h-72 w-72 rounded-full bg-[#10B981]/20 blur-[100px]"
        style={{ animationDelay: "5.5s" }}
      />

      {/* Eco Arena radial spotlight behind the podium */}
      <div
        className="absolute left-1/2 top-[290px] h-[360px] w-[min(92vw,860px)] -translate-x-1/2 rounded-full opacity-75 blur-[60px]"
        style={{
          background:
            "radial-gradient(circle, rgba(16,185,129,0.34) 0%, rgba(163,230,53,0.14) 45%, transparent 75%)",
        }}
      />

      {/* Gentle golden spotlight behind 1st place winner */}
      <div
        className="eco-animate-gold-pulse absolute left-1/2 top-[270px] h-[240px] w-[260px] -translate-x-1/2 rounded-full blur-[55px]"
        style={{
          background:
            "radial-gradient(circle, rgba(234,179,8,0.32) 0%, rgba(250,204,21,0.12) 55%, transparent 75%)",
        }}
      />

      {/* Subtle environmental landscape & tree silhouettes */}
      <svg
        viewBox="0 0 1440 260"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-[440px] h-[210px] w-full opacity-[0.16] sm:top-[460px] sm:h-[240px]"
      >
        <path
          d="M0 190 Q220 110 470 165 T960 145 T1440 175 L1440 260 L0 260 Z"
          fill="#064E3B"
        />
        <path
          d="M0 215 Q320 155 680 195 T1220 170 T1440 205 L1440 260 L0 260 Z"
          fill="#14532D"
        />
        {/* Stylized pine/canopy silhouettes left & right */}
        <g fill="#064E3B">
          <path d="M90 195 L112 135 L134 195 Z" />
          <path d="M126 198 L145 150 L164 198 Z" />
          <path d="M1275 190 L1300 122 L1325 190 Z" />
          <path d="M1320 196 L1340 145 L1360 196 Z" />
          <circle cx="230" cy="176" r="22" />
          <circle cx="254" cy="182" r="16" />
          <circle cx="1185" cy="172" r="24" />
          <circle cx="1212" cy="180" r="17" />
        </g>
      </svg>

      {/* Lightweight floating leaf particles */}
      <svg
        viewBox="0 0 24 24"
        className="eco-animate-leaf absolute left-[8%] top-[130px] h-6 w-6 text-[#A3E635]/35"
        fill="currentColor"
      >
        <path d="M19 4C13 4 7 7.5 5 14c4 1 9.5-.5 12.5-4.5 1.3-1.8 1.6-3.7 1.5-5.5Z" />
      </svg>
      <svg
        viewBox="0 0 24 24"
        className="eco-animate-leaf-alt absolute right-[10%] top-[155px] h-7 w-7 text-[#10B981]/35"
        fill="currentColor"
        style={{ animationDelay: "1.4s" }}
      >
        <path d="M19 4C13 4 7 7.5 5 14c4 1 9.5-.5 12.5-4.5 1.3-1.8 1.6-3.7 1.5-5.5Z" />
      </svg>
      <svg
        viewBox="0 0 24 24"
        className="eco-animate-leaf absolute left-[18%] top-[340px] hidden h-5 w-5 text-[#A3E635]/30 sm:block"
        fill="currentColor"
        style={{ animationDelay: "2.8s" }}
      >
        <path d="M19 4C13 4 7 7.5 5 14c4 1 9.5-.5 12.5-4.5 1.3-1.8 1.6-3.7 1.5-5.5Z" />
      </svg>
      <svg
        viewBox="0 0 24 24"
        className="eco-animate-leaf-alt absolute right-[17%] top-[360px] hidden h-5 w-5 text-[#A3E635]/30 sm:block"
        fill="currentColor"
        style={{ animationDelay: "4.1s" }}
      >
        <path d="M19 4C13 4 7 7.5 5 14c4 1 9.5-.5 12.5-4.5 1.3-1.8 1.6-3.7 1.5-5.5Z" />
      </svg>
      <svg
        viewBox="0 0 24 24"
        className="eco-animate-leaf absolute left-[5%] top-[860px] h-6 w-6 text-[#10B981]/15"
        fill="currentColor"
        style={{ animationDelay: "1.9s" }}
      >
        <path d="M19 4C13 4 7 7.5 5 14c4 1 9.5-.5 12.5-4.5 1.3-1.8 1.6-3.7 1.5-5.5Z" />
      </svg>
      <svg
        viewBox="0 0 24 24"
        className="eco-animate-leaf-alt absolute right-[6%] top-[980px] h-7 w-7 text-[#14532D]/12"
        fill="currentColor"
        style={{ animationDelay: "3.3s" }}
      >
        <path d="M19 4C13 4 7 7.5 5 14c4 1 9.5-.5 12.5-4.5 1.3-1.8 1.6-3.7 1.5-5.5Z" />
      </svg>

      {/* Subtle ambient dust/pollen particles in the Eco Arena */}
      <span className="eco-animate-sparkle absolute left-[24%] top-[240px] h-1.5 w-1.5 rounded-full bg-[#A3E635]/60" />
      <span
        className="eco-animate-sparkle absolute right-[25%] top-[265px] h-1.5 w-1.5 rounded-full bg-amber-300/60"
        style={{ animationDelay: "1.1s" }}
      />
      <span
        className="eco-animate-sparkle absolute left-[38%] top-[210px] h-1 w-1 rounded-full bg-emerald-200/70"
        style={{ animationDelay: "1.8s" }}
      />
      <span
        className="eco-animate-sparkle absolute right-[36%] top-[225px] h-1 w-1 rounded-full bg-[#A3E635]/70"
        style={{ animationDelay: "0.7s" }}
      />
    </div>
  );
}
