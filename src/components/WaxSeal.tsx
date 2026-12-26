interface WaxSealProps {
  size?: number;
  monogram?: string;
  subdued?: boolean;
}

/**
 * Handcrafted SVG wax seal in deep burgundy and champagne gold.
 */
export function WaxSeal({ size = 84, monogram = 'AC', subdued = false }: WaxSealProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ opacity: subdued ? 0.72 : 1 }}
    >
      <defs>
        <radialGradient id="wax-grad" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#7A1D31" />
          <stop offset="52%" stopColor="#4A0E1C" />
          <stop offset="100%" stopColor="#26060E" />
        </radialGradient>
        <linearGradient id="gold-rim" x1="18" y1="14" x2="82" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E4C992" />
          <stop offset="50%" stopColor="#C9A86A" />
          <stop offset="100%" stopColor="#8C6D37" />
        </linearGradient>
      </defs>

      {/* Organic outer wax edge */}
      <path
        d="M50 5C58 4 65 8 72 11C79 14 86 19 89 27C92 34 96 42 95 50C94 58 92 67 88 74C83 81 76 87 68 90C60 93 52 96 44 94C35 92 27 90 21 84C14 78 9 71 7 62C5 54 4 45 7 37C10 29 15 21 22 15C29 9 41 6 50 5Z"
        fill="url(#wax-grad)"
        stroke="rgba(201, 168, 106, 0.35)"
        strokeWidth="1"
      />

      {/* Pressed inner ring */}
      <circle cx="50" cy="50" r="34" stroke="url(#gold-rim)" strokeWidth="1.2" opacity="0.82" />
      <circle cx="50" cy="50" r="29" stroke="rgba(201, 168, 106, 0.3)" strokeWidth="0.6" />

      {/* Monogram */}
      <text
        x="50"
        y="56"
        textAnchor="middle"
        fill="url(#gold-rim)"
        fontFamily="'Cormorant Garamond', Georgia, serif"
        fontSize="20"
        fontStyle="italic"
        letterSpacing="2"
      >
        {monogram}
      </text>
    </svg>
  );
}
