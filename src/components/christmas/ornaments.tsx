import React from "react";

interface SvgProps {
  className?: string;
}

/** Crisp 8-point Bethlehem star — pure flat geometric diamond facets */
export function ChristmasStar({ className = "h-5 w-5" }: SvgProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M16 1L18.1 11.9L26 6L20.1 13.9L31 16L20.1 18.1L26 26L18.1 20.1L16 31L13.9 20.1L6 26L11.9 18.1L1 16L11.9 13.9L6 6L13.9 11.9L16 1Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Cozy layered Christmas tree emblem with bright ornaments & star topper */
export function ChristmasTreeCrest({ className = "h-8 w-8" }: SvgProps) {
  return (
    <svg
      viewBox="0 0 44 48"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M22 2L23.4 6.1L27.5 7.5L23.4 8.9L22 13L20.6 8.9L16.5 7.5L20.6 6.1L22 2Z"
        fill="#F4D483"
      />
      <path d="M22 12L31 22H13L22 12Z" fill="#2B6E56" />
      <path d="M22 19L34.5 31H9.5L22 19Z" fill="#1D5340" />
      <path d="M22 26L38 40H6L22 26Z" fill="#2B6E56" />
      <rect x="19" y="40" width="6" height="6" rx="1.5" fill="#DFA938" />
      <circle cx="19" cy="24" r="2" fill="#C4253B" />
      <circle cx="26" cy="28" r="1.8" fill="#F4D483" />
      <circle cx="15" cy="34" r="2" fill="#F4D483" />
      <circle cx="28" cy="35" r="2.2" fill="#C4253B" />
      <circle cx="21.5" cy="37" r="1.6" fill="#FFFDF8" />
    </svg>
  );
}

/** Lush Christmas Wreath with crimson bow, holly berries & golden ornaments */
export function ChristmasWreath({ className = "h-16 w-16" }: SvgProps) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Layered flat pine ring */}
      <circle
        cx="48"
        cy="50"
        r="31"
        stroke="#1D5340"
        strokeWidth="15"
      />
      <circle
        cx="48"
        cy="50"
        r="31"
        stroke="#2B6E56"
        strokeWidth="8"
        strokeDasharray="10 7"
      />
      <circle
        cx="48"
        cy="50"
        r="24"
        stroke="#DFA938"
        strokeWidth="1.5"
        strokeDasharray="3 5"
      />
      {/* Ornaments around the wreath */}
      <circle cx="20" cy="42" r="4" fill="#C4253B" />
      <circle cx="76" cy="42" r="4" fill="#C4253B" />
      <circle cx="28" cy="72" r="3.8" fill="#DFA938" />
      <circle cx="68" cy="72" r="3.8" fill="#DFA938" />
      <circle cx="48" cy="81" r="4" fill="#C4253B" />
      <circle cx="24" cy="58" r="2.6" fill="#F4D483" />
      <circle cx="72" cy="58" r="2.6" fill="#F4D483" />
      {/* Top Festive Crimson Ribbon Bow */}
      <path
        d="M48 21C40 10 26 11 27 20C28 27 39 25 48 21Z"
        fill="#C4253B"
      />
      <path
        d="M48 21C56 10 70 11 69 20C68 27 57 25 48 21Z"
        fill="#C4253B"
      />
      <path d="M45 23L37 37L43 35L47 24Z" fill="#9F1B2F" />
      <path d="M51 23L59 37L53 35L49 24Z" fill="#9F1B2F" />
      <circle cx="48" cy="21" r="4.5" fill="#9F1B2F" stroke="#F4D483" strokeWidth="1.4" />
    </svg>
  );
}

/** Festive Golden Jingle Bells with Holly Leaves & Crimson Bow */
export function HolidayBells({ className = "h-14 w-14" }: SvgProps) {
  return (
    <svg
      viewBox="0 0 88 88"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Left holly leaf */}
      <path
        d="M42 26C32 16 18 16 10 25C18 28 24 33 42 26Z"
        fill="#2B6E56"
      />
      {/* Right holly leaf */}
      <path
        d="M46 26C56 16 70 16 78 25C70 28 64 33 46 26Z"
        fill="#1D5340"
      />
      {/* Left bell */}
      <g transform="rotate(-16 34 48)">
        <path
          d="M22 58C22 40 27 32 35 32C43 32 48 40 48 58L52 64H18L22 58Z"
          fill="#DFA938"
          stroke="#9D731E"
          strokeWidth="1.5"
        />
        <circle cx="35" cy="66" r="4.2" fill="#9D731E" />
        <path d="M24 54H46" stroke="#FFFDF8" strokeWidth="2" strokeLinecap="round" />
      </g>
      {/* Right bell */}
      <g transform="rotate(16 54 48)">
        <path
          d="M40 58C40 40 45 32 53 32C61 32 66 40 66 58L70 64H36L40 58Z"
          fill="#F4D483"
          stroke="#9D731E"
          strokeWidth="1.5"
        />
        <circle cx="53" cy="66" r="4.2" fill="#9D731E" />
        <path d="M42 54H64" stroke="#FFFDF8" strokeWidth="2" strokeLinecap="round" />
      </g>
      {/* Center Crimson Ribbon Bow */}
      <path d="M44 26C37 18 28 19 29 26C30 31 38 30 44 26Z" fill="#C4253B" />
      <path d="M44 26C51 18 60 19 59 26C58 31 50 30 44 26Z" fill="#C4253B" />
      <circle cx="44" cy="26" r="4.2" fill="#9F1B2F" />
    </svg>
  );
}

/** Crossed Peppermint Candy Canes with Pine Sprig & Bow */
export function CandyCaneBow({ className = "h-12 w-12" }: SvgProps) {
  return (
    <svg
      viewBox="0 0 72 72"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Left cane */}
      <g transform="rotate(-22 36 40)">
        <path
          d="M28 62V24C28 15 42 15 42 24"
          stroke="#FFFDF8"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M28 62V24C28 15 42 15 42 24"
          stroke="#C4253B"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray="6 7"
        />
      </g>
      {/* Right cane */}
      <g transform="rotate(22 36 40)">
        <path
          d="M44 62V24C44 15 30 15 30 24"
          stroke="#FFFDF8"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M44 62V24C44 15 30 15 30 24"
          stroke="#C4253B"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray="6 7"
        />
      </g>
      {/* Bow */}
      <path d="M36 40C29 33 20 35 22 41C24 46 31 44 36 40Z" fill="#1D5340" />
      <path d="M36 40C43 33 52 35 50 41C48 46 41 44 36 40Z" fill="#1D5340" />
      <circle cx="36" cy="40" r="4" fill="#DFA938" />
    </svg>
  );
}

/** Lush Evergreen Pine Corner Bough with Crimson Berries & Gold Stars */
export function PineBoughCorner({ className = "h-28 w-44" }: SvgProps) {
  return (
    <svg
      viewBox="0 0 220 130"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Back pine branch */}
      <path
        d="M-8 -4C36 22 86 24 148 14C116 34 78 44 36 46C66 56 96 54 128 48C86 72 44 78 -6 72Z"
        fill="#1D5340"
      />
      {/* Front bright pine needles cluster */}
      <path
        d="M-6 2C42 10 92 10 176 4C138 22 96 28 52 30C84 42 122 40 156 32C112 56 62 60 12 58C38 74 66 84 94 90C52 94 18 90 -8 106Z"
        fill="#2B6E56"
      />
      {/* Festive holly berries */}
      <circle cx="48" cy="26" r="5.5" fill="#C4253B" />
      <circle cx="57" cy="33" r="5" fill="#C4253B" />
      <circle cx="44" cy="36" r="4.8" fill="#9F1B2F" />
      <circle cx="46.5" cy="24.5" r="1.4" fill="#FFFDF8" />
      <circle cx="55.5" cy="31.5" r="1.2" fill="#FFFDF8" />

      <circle cx="104" cy="20" r="4.5" fill="#C4253B" />
      <circle cx="112" cy="26" r="4" fill="#C4253B" />
      <circle cx="103" cy="28" r="3.8" fill="#9F1B2F" />

      {/* Warm gold accents */}
      <circle cx="78" cy="38" r="4.5" fill="#DFA938" />
      <circle cx="24" cy="56" r="5" fill="#F4D483" />
      <path
        d="M142 18L143.5 23L148.5 24.5L143.5 26L142 31L140.5 26L135.5 24.5L140.5 23L142 18Z"
        fill="#F4D483"
      />
    </svg>
  );
}

/** Cozy Illustrated Winter Pine Forest, Snowy Hills & Gift Boxes Skyline (Zero Gradients) */
export function WinterPineSkyline({
  className = "w-full h-24 sm:h-32",
  bottomColor = "#F7F1E5",
}: SvgProps & { bottomColor?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden ${className}`}
    >
      {/* Background hills stretch seamlessly edge-to-edge */}
      <svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        fill="none"
        className="absolute inset-0 block h-full w-full"
      >
        {/* Distant dark spruce hill */}
        <path
          d="M0 105C180 65 360 72 560 98C760 124 980 62 1200 76C1310 83 1385 96 1440 104V160H0V105Z"
          fill="#0C291F"
        />
        {/* Rolling soft snow drift behind */}
        <path
          d="M0 126C210 92 430 144 720 118C1010 92 1230 134 1440 112V160H0V126Z"
          fill="#EDE3D0"
        />
        {/* Foreground smooth snow hill seamlessly merging into page body */}
        <path
          d="M0 136C260 108 520 152 820 126C1060 105 1270 142 1440 124V160H0V136Z"
          fill={bottomColor}
        />
      </svg>

      {/* Proportional pines and cottages keep crisp aspect ratio on any screen width */}
      <svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="xMidYMax slice"
        fill="none"
        className="absolute inset-0 block h-full w-full"
      >
        {[
          { x: 75, y: 92, s: 1.0, c: "#1D5340" },
          { x: 145, y: 98, s: 0.78, c: "#2B6E56" },
          { x: 225, y: 86, s: 1.08, c: "#1D5340" },
          { x: 298, y: 98, s: 0.76, c: "#2B6E56" },
          { x: 435, y: 96, s: 0.85, c: "#1D5340" },
          { x: 512, y: 104, s: 0.72, c: "#2B6E56" },
          { x: 928, y: 98, s: 0.8, c: "#1D5340" },
          { x: 1018, y: 86, s: 1.06, c: "#2B6E56" },
          { x: 1106, y: 92, s: 0.94, c: "#1D5340" },
          { x: 1232, y: 84, s: 1.1, c: "#2B6E56" },
          { x: 1318, y: 94, s: 0.9, c: "#1D5340" },
          { x: 1388, y: 90, s: 0.98, c: "#2B6E56" },
        ].map((t, idx) => (
          <g key={idx} transform={`translate(${t.x}, ${t.y}) scale(${t.s})`}>
            <rect x="-3" y="22" width="6" height="10" rx="1" fill="#5C3D2E" />
            <polygon points="0,-42 15,-14 -15,-14" fill={t.c} />
            <polygon points="0,-26 20,6 -20,6" fill={t.c} />
            <polygon points="0,-8 25,26 -25,26" fill={t.c} />
            <polygon points="0,-42 8,-28 -8,-28" fill="#FFFDF8" />
            <circle cx="-6" cy="-4" r="2.2" fill="#F4D483" />
            <circle cx="8" cy="10" r="2.2" fill="#C4253B" />
          </g>
        ))}

        {/* Cozy cottage left */}
        <g transform="translate(345, 78)">
          <rect x="0" y="16" width="44" height="30" rx="2" fill="#1D5340" />
          <polygon points="-6,18 22,-4 50,18" fill="#C4253B" />
          <path
            d="M-4,17 L22,-3 L48,17"
            stroke="#FFFDF8"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <rect x="10" y="24" width="9" height="10" rx="1.5" fill="#F4D483" />
          <rect x="25" y="24" width="9" height="10" rx="1.5" fill="#F4D483" />
        </g>

        {/* Cozy cottage right */}
        <g transform="translate(1148, 76)">
          <rect x="0" y="16" width="42" height="30" rx="2" fill="#1D5340" />
          <polygon points="-5,18 21,-3 47,18" fill="#C4253B" />
          <path
            d="M-3,17 L21,-2 L45,17"
            stroke="#FFFDF8"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <rect x="9" y="24" width="8" height="10" rx="1.5" fill="#F4D483" />
          <rect x="24" y="24" width="8" height="10" rx="1.5" fill="#F4D483" />
        </g>
      </svg>
    </div>
  );
}

/** Refined botanical holly sprig */
export function HollySprig({ className = "h-8 w-20" }: SvgProps) {
  return (
    <svg
      viewBox="0 0 96 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M44 20C35 11 21 10 9 16C14 19 15 24 11 28C22 30 34 27 44 20Z"
        fill="#2B6E56"
        stroke="#F4D483"
        strokeWidth="1.2"
      />
      <path d="M43 20H15" stroke="#F4D483" strokeWidth="0.9" />
      <path
        d="M52 20C61 11 75 10 87 16C82 19 81 24 85 28C74 30 62 27 52 20Z"
        fill="#2B6E56"
        stroke="#F4D483"
        strokeWidth="1.2"
      />
      <path d="M53 20H81" stroke="#F4D483" strokeWidth="0.9" />
      <circle cx="48" cy="17" r="4" fill="#C4253B" />
      <circle cx="43.8" cy="23.5" r="3.6" fill="#C4253B" />
      <circle cx="52.2" cy="23.5" r="3.6" fill="#C4253B" />
      <circle cx="46.8" cy="15.8" r="1.1" fill="#FFFDF8" />
      <circle cx="42.8" cy="22.3" r="0.9" fill="#FFFDF8" />
      <circle cx="51.2" cy="22.3" r="0.9" fill="#FFFDF8" />
    </svg>
  );
}

/** Soft rounded botanical holly corner accent for stationery cards */
export function PineCornerOrnament({ className = "h-12 w-12" }: SvgProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M10 38C10 20 20 10 38 10"
        stroke="#DFA938"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M17 17C22 13 30 13 34 16C28 21 22 21 17 17Z"
        fill="#2B6E56"
      />
      <path
        d="M17 17C13 22 13 30 16 34C21 28 21 22 17 17Z"
        fill="#1D5340"
      />
      <circle cx="16" cy="16" r="3.2" fill="#C4253B" />
      <circle cx="21" cy="14" r="2.2" fill="#C4253B" />
      <circle cx="14" cy="21" r="2.2" fill="#C4253B" />
      <circle cx="15.2" cy="15" r="0.8" fill="#FFFDF8" />
    </svg>
  );
}

/** Festive Hanging Christmas Ornament (4 varied patterns — zero flags, zero gradients) */
export function HangingBauble({
  className = "h-32 w-14",
  variant = "crimson",
}: SvgProps & { variant?: "crimson" | "gold" | "pine" | "snowflake" }) {
  if (variant === "snowflake") {
    return (
      <svg
        viewBox="0 0 56 140"
        fill="none"
        aria-hidden="true"
        className={className}
      >
        <line x1="28" y1="0" x2="28" y2="56" stroke="#F4D483" strokeWidth="1.4" />
        {/* Tiny crimson bow at crown */}
        <path d="M28 57C22 50 15 52 17 57C19 60 24 59 28 57Z" fill="#C4253B" />
        <path d="M28 57C34 50 41 52 39 57C37 60 32 59 28 57Z" fill="#C4253B" />
        <rect x="22" y="56" width="12" height="7" rx="2" fill="#DFA938" />
        {/* Warm ivory frosty sphere with gold trim */}
        <circle cx="28" cy="88" r="24" fill="#FFFDF8" stroke="#DFA938" strokeWidth="2" />
        <circle cx="28" cy="88" r="19" stroke="#C4253B" strokeWidth="1" strokeDasharray="2 3.5" />
        {/* Crisp 6-arm Christmas snowflake crystal */}
        <g stroke="#1D5340" strokeWidth="1.8" strokeLinecap="round">
          <line x1="28" y1="73" x2="28" y2="103" />
          <line x1="15" y1="80.5" x2="41" y2="95.5" />
          <line x1="41" y1="80.5" x2="15" y2="95.5" />
        </g>
        <g stroke="#C4253B" strokeWidth="1.3" strokeLinecap="round">
          <path d="M25 77L28 80L31 77" />
          <path d="M25 99L28 96L31 99" />
          <path d="M18.5 85L22 84L20.5 80.5" />
          <path d="M37.5 91L34 92L35.5 95.5" />
          <path d="M37.5 85L34 84L35.5 80.5" />
          <path d="M18.5 91L22 92L20.5 95.5" />
        </g>
        <circle cx="28" cy="88" r="3" fill="#DFA938" />
        <line x1="28" y1="112" x2="28" y2="124" stroke="#F4D483" strokeWidth="1.2" />
        <circle cx="28" cy="126" r="2.5" fill="#F4D483" />
      </svg>
    );
  }

  const fill =
    variant === "crimson"
      ? "#C4253B"
      : variant === "gold"
        ? "#DFA938"
        : "#2B6E56";
  const band =
    variant === "crimson"
      ? "#9F1B2F"
      : variant === "gold"
        ? "#C4253B"
        : "#1D5340";
  const accent = variant === "gold" ? "#FFFDF8" : "#F4D483";

  return (
    <svg
      viewBox="0 0 56 140"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <line x1="28" y1="0" x2="28" y2="56" stroke="#F4D483" strokeWidth="1.4" />
      <polygon points="28,46 31,50 28,54 25,50" fill="#F4D483" />
      <rect x="22" y="56" width="12" height="7" rx="2" fill="#DFA938" />
      <circle cx="28" cy="88" r="24" fill={fill} stroke="#F4D483" strokeWidth="1.6" />
      <circle cx="28" cy="88" r="18" fill={band} />
      <path
        d="M28 73L30.2 85.8L43 88L30.2 90.2L28 103L25.8 90.2L13 88L25.8 85.8L28 73Z"
        fill={accent}
      />
      <circle cx="15" cy="76" r="1.8" fill={accent} />
      <circle cx="41" cy="76" r="1.8" fill={accent} />
      <circle cx="15" cy="100" r="1.8" fill={accent} />
      <circle cx="41" cy="100" r="1.8" fill={accent} />
      <line x1="28" y1="112" x2="28" y2="126" stroke="#F4D483" strokeWidth="1.2" />
      <polygon points="28,125 30.5,129 28,133 25.5,129" fill="#F4D483" />
    </svg>
  );
}

/** Cozy Snow-Capped Evergreen Pine Tree — trunk plants cleanly into the snow ground (no floating oval) */
export function SnowyPineTree({
  className = "h-28 w-24",
  lit = false,
}: SvgProps & { lit?: boolean }) {
  return (
    <svg
      viewBox="0 0 112 128"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Tree trunk planted down to bottom edge */}
      <rect x="49" y="106" width="14" height="22" rx="2" fill="#7A4C2A" />

      {/* Bottom evergreen bough */}
      <path
        d="M56 54L98 108C99 110 97.5 112 95 112H17C14.5 112 13 110 14 108L56 54Z"
        fill="#1D5340"
      />
      {/* Snow trim bottom tier */}
      <path
        d="M24 96C34 102 44 96 56 101C68 96 78 102 88 96L94 106C81 112 69 106 56 110C43 106 31 112 18 106L24 96Z"
        fill="#FFFDF8"
      />

      {/* Middle evergreen bough */}
      <path
        d="M56 32L88 78C89 80 87.5 82 85 82H27C24.5 82 23 80 24 78L56 32Z"
        fill="#2B6E56"
      />
      {/* Snow trim middle tier */}
      <path
        d="M32 69C40 75 48 69 56 74C64 69 72 75 80 69L84 77C74 82 65 77 56 81C47 77 38 82 28 77L32 69Z"
        fill="#FFFDF8"
      />

      {/* Top evergreen bough */}
      <path
        d="M56 14L77 48C78 50 76.5 52 74 52H38C35.5 52 34 50 35 48L56 14Z"
        fill="#1D5340"
      />
      {/* Snow cap at peak */}
      <path
        d="M56 14L67 32C62 36 59 32 56 35C53 32 50 36 45 32L56 14Z"
        fill="#FFFDF8"
      />

      {/* Golden Christmas Star Topper */}
      <path
        d="M56 2L58.4 9.5L66 11.8L58.4 14.1L56 21.6L53.6 14.1L46 11.8L53.6 9.5L56 2Z"
        fill={lit ? "#FFFDF8" : "#F4D483"}
        stroke="#DFA938"
        strokeWidth="1"
      />

      {/* Colorful flat baubles */}
      <circle cx="46" cy="46" r="3.4" fill="#C4253B" />
      <circle cx="65" cy="48" r="3.2" fill={lit ? "#FFFDF8" : "#F4D483"} />
      <circle cx="40" cy="67" r="3.6" fill={lit ? "#FFFDF8" : "#F4D483"} />
      <circle cx="58" cy="64" r="3.8" fill="#C4253B" />
      <circle cx="72" cy="72" r="3.4" fill="#DFA938" />
      <circle cx="34" cy="92" r="4" fill="#C4253B" />
      <circle cx="54" cy="90" r="3.8" fill={lit ? "#FFFDF8" : "#F4D483"} />
      <circle cx="75" cy="93" r="4" fill="#C4253B" />
    </svg>
  );
}

/** Hanging Faceted Christmas Star Ornament (flat two-tone gold & crimson jewel — zero gradients) */
export function HangingStarOrnament({
  className = "h-36 w-14",
  variant = "gold",
}: SvgProps & { variant?: "gold" | "ivory" | "crimson" }) {
  const lightFacet =
    variant === "gold"
      ? "#F4D483"
      : variant === "ivory"
        ? "#FFFDF8"
        : "#D9384E";
  const darkFacet =
    variant === "gold"
      ? "#DFA938"
      : variant === "ivory"
        ? "#EDE3D0"
        : "#9F1B2F";
  const centerGem = variant === "crimson" ? "#F4D483" : "#C4253B";

  return (
    <svg
      viewBox="0 0 64 152"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Hanging gold cord */}
      <line x1="32" y1="0" x2="32" y2="62" stroke="#F4D483" strokeWidth="1.4" />
      <circle cx="32" cy="54" r="2.2" fill="#F4D483" />
      {/* Tiny crimson ribbon bow */}
      <path d="M32 62C26 55 19 57 21 62C23 65 28 64 32 62Z" fill="#C4253B" />
      <path d="M32 62C38 55 45 57 43 62C41 65 36 64 32 62Z" fill="#C4253B" />
      <circle cx="32" cy="62" r="2.6" fill="#DFA938" />

      {/* Crisp 8-point faceted Christmas star */}
      {/* Secondary diagonal points */}
      <polygon
        points="32,96 48,80 39,96 48,112 32,96 16,112 25,96 16,80"
        fill={darkFacet}
        stroke="#DFA938"
        strokeWidth="1"
      />
      {/* Primary cardinal points — two-tone flat facets */}
      <polygon points="32,64 38,90 32,96" fill={lightFacet} />
      <polygon points="32,64 26,90 32,96" fill={darkFacet} />

      <polygon points="62,96 38,102 32,96" fill={darkFacet} />
      <polygon points="62,96 38,90 32,96" fill={lightFacet} />

      <polygon points="32,128 26,102 32,96" fill={lightFacet} />
      <polygon points="32,128 38,102 32,96" fill={darkFacet} />

      <polygon points="2,96 26,90 32,96" fill={darkFacet} />
      <polygon points="2,96 26,102 32,96" fill={lightFacet} />

      {/* Center jewel */}
      <circle cx="32" cy="96" r="5" fill={centerGem} stroke="#FFFDF8" strokeWidth="1.3" />

      {/* Hanging tail diamond */}
      <line x1="32" y1="128" x2="32" y2="142" stroke="#F4D483" strokeWidth="1.2" />
      <polygon points="32,140 35,145 32,150 29,145" fill="#F4D483" />
    </svg>
  );
}

/** Editorial scalloped crimson wax seal stamp */
export function WaxSealStamp({
  className = "h-24 w-24",
  label = "25 DIC",
}: SvgProps & { label?: string }) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M48 4C55 4 61 7 67 9C73 11 79 14 83 20C87 26 89 33 91 40C93 47 92 54 89 61C86 68 83 75 77 80C71 85 64 88 57 90C50 92 43 92 36 90C29 88 22 85 17 79C12 73 8 66 6 59C4 52 4 44 6 37C8 30 11 23 16 17C21 11 28 8 35 6C40 4.5 44 4 48 4Z"
        fill="#C4253B"
      />
      <circle
        cx="48"
        cy="48"
        r="34"
        fill="#9F1B2F"
        stroke="#F4D483"
        strokeWidth="1.6"
      />
      <circle
        cx="48"
        cy="48"
        r="28.5"
        fill="#C4253B"
        stroke="#F4D483"
        strokeWidth="1"
        strokeDasharray="2.5 3"
      />
      <path
        d="M48 25L49.8 35.8L60 37.5L49.8 39.2L48 50L46.2 39.2L36 37.5L46.2 35.8L48 25Z"
        fill="#F4D483"
      />
      <text
        x="48"
        y="65"
        textAnchor="middle"
        fill="#FFFDF8"
        fontSize="9.5"
        fontWeight="700"
        letterSpacing="2.2"
        fontFamily="system-ui, sans-serif"
      >
        {label}
      </text>
    </svg>
  );
}

/** Cozy rounded holiday gift parcel illustration */
export function GiftBoxIllustration({ className = "h-20 w-20" }: SvgProps) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M48 30C42 16 26 15 26 24C26 30 37 31 48 30Z"
        fill="#C4253B"
        stroke="#F4D483"
        strokeWidth="1.5"
      />
      <path
        d="M48 30C54 16 70 15 70 24C70 30 59 31 48 30Z"
        fill="#C4253B"
        stroke="#F4D483"
        strokeWidth="1.5"
      />
      <rect
        x="14"
        y="30"
        width="68"
        height="15"
        rx="5"
        fill="#1D5340"
        stroke="#DFA938"
        strokeWidth="1.6"
      />
      <rect
        x="18"
        y="45"
        width="60"
        height="39"
        rx="6"
        fill="#FFFDF8"
        stroke="#1D5340"
        strokeWidth="1.8"
      />
      <rect x="23" y="50" width="50" height="29" rx="3" stroke="#DFA938" strokeWidth="1" strokeDasharray="3 3" />
      <rect x="42" y="30" width="12" height="54" fill="#C4253B" />
      <line x1="42" y1="30" x2="42" y2="84" stroke="#F4D483" strokeWidth="1.1" />
      <line x1="54" y1="30" x2="54" y2="84" stroke="#F4D483" strokeWidth="1.1" />
    </svg>
  );
}

export function OrnamentalDivider({
  dark = false,
  withHolly = false,
}: {
  dark?: boolean;
  withHolly?: boolean;
}) {
  const lineColor = dark ? "bg-gold-500/40" : "bg-gold-500/50";
  return (
    <div
      className="my-6 flex items-center justify-center gap-4"
      aria-hidden="true"
    >
      <span className={`h-px flex-1 ${lineColor}`} />
      {withHolly ? (
        <HollySprig className="h-7 w-16 shrink-0" />
      ) : (
        <ChristmasStar className="h-4 w-4 shrink-0 text-gold-500" />
      )}
      <span className={`h-px flex-1 ${lineColor}`} />
    </div>
  );
}

export function UiIcon({
  name,
  className = "h-4 w-4",
}: {
  name:
    | "lock"
    | "mail"
    | "qr"
    | "screen"
    | "phone"
    | "copy"
    | "check"
    | "trash"
    | "refresh"
    | "arrowRight"
    | "arrowLeft"
    | "eyeOff"
    | "plus"
    | "users"
    | "close"
    | "fullscreen"
    | "volumeOn"
    | "volumeOff"
    | "music"
    | "play"
    | "pause"
    | "skip"
    | "shuffle"
    | "camera"
    | "video"
    | "download";
  className?: string;
}) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true as const,
  };

  switch (name) {
    case "lock":
      return (
        <svg {...common}>
          <rect x="4" y="11" width="16" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
      );
    case "mail":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 7l9 6 9-6" />
        </svg>
      );
    case "qr":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <path d="M14 14h3v3h-3zM19 14h2v7h-7v-2" />
        </svg>
      );
    case "screen":
      return (
        <svg {...common}>
          <rect x="2" y="4" width="20" height="13" rx="2" />
          <path d="M8 21h8M12 17v4" />
        </svg>
      );
    case "phone":
      return (
        <svg {...common}>
          <rect x="6" y="2" width="12" height="20" rx="2.5" />
          <line x1="12" y1="18" x2="12.01" y2="18" />
        </svg>
      );
    case "copy":
      return (
        <svg {...common}>
          <rect x="9" y="9" width="12" height="12" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <path d="M20 6L9 17l-5-5" />
        </svg>
      );
    case "trash":
      return (
        <svg {...common}>
          <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" />
        </svg>
      );
    case "refresh":
      return (
        <svg {...common}>
          <path d="M21 12a9 9 0 1 1-2.64-6.36L21 8" />
          <path d="M21 3v5h-5" />
        </svg>
      );
    case "arrowRight":
      return (
        <svg {...common}>
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      );
    case "arrowLeft":
      return (
        <svg {...common}>
          <path d="M19 12H5M11 6l-6 6 6 6" />
        </svg>
      );
    case "eyeOff":
      return (
        <svg {...common}>
          <path d="M3 3l18 18" />
          <path d="M10.58 10.58a2 2 0 0 0 2.83 2.83" />
          <path d="M9.88 5.09A9.77 9.77 0 0 1 12 4.88c5 0 9.27 3.11 11 7.12a11.7 11.7 0 0 1-4.16 5.09" />
          <path d="M6.61 6.61A11.74 11.74 0 0 0 1 12c1.73 4.01 6 7.12 11 7.12 1.61 0 3.15-.33 4.54-.92" />
        </svg>
      );
    case "plus":
      return (
        <svg {...common}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      );
    case "users":
      return (
        <svg {...common}>
          <circle cx="9" cy="8" r="3.5" />
          <path d="M2 20c0-3.5 3.1-6 7-6s7 2.5 7 6" />
          <circle cx="17.5" cy="9" r="2.5" />
          <path d="M16 14.3c2.8.5 5 2.4 5 5.7" />
        </svg>
      );
    case "close":
      return (
        <svg {...common}>
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      );
    case "fullscreen":
      return (
        <svg {...common}>
          <path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3" />
        </svg>
      );
    case "volumeOn":
      return (
        <svg {...common}>
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </svg>
      );
    case "volumeOff":
      return (
        <svg {...common}>
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <line x1="23" y1="9" x2="17" y2="15" />
          <line x1="17" y1="9" x2="23" y2="15" />
        </svg>
      );
    case "music":
      return (
        <svg {...common}>
          <path d="M9 18V5l12-2v13" />
          <circle cx="6" cy="18" r="3" />
          <circle cx="18" cy="16" r="3" />
        </svg>
      );
    case "play":
      return (
        <svg {...common}>
          <polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none" />
        </svg>
      );
    case "pause":
      return (
        <svg {...common}>
          <rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none" />
          <rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "skip":
      return (
        <svg {...common}>
          <polygon points="5 4 15 12 5 20 5 4" />
          <line x1="19" y1="5" x2="19" y2="19" />
        </svg>
      );
    case "shuffle":
      return (
        <svg {...common}>
          <polyline points="16 3 21 3 21 8" />
          <line x1="4" y1="20" x2="21" y2="3" />
          <polyline points="21 16 21 21 16 21" />
          <line x1="15" y1="15" x2="21" y2="21" />
          <line x1="4" y1="4" x2="9" y2="9" />
        </svg>
      );
    case "camera":
      return (
        <svg {...common}>
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
          <circle cx="12" cy="13" r="4" />
        </svg>
      );
    case "video":
      return (
        <svg {...common}>
          <polygon points="23 7 16 12 23 17 23 7" />
          <rect x="1" y="5" width="15" height="14" rx="2" />
        </svg>
      );
    case "download":
      return (
        <svg {...common}>
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
      );
  }
}
