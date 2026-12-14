import React from "react";

// Same lucide glyphs the AllerCarte app draws on map pins and dish tiles.
// Confirmed and estimated share one check; the filled or dashed circle around
// it tells them apart. No shield (design system).
const CHECK = "M20 6 9 17l-5-5";

const GLYPHS = {
  safe: [<path key="c" d={CHECK} />],
  likely: [<path key="c" d={CHECK} />],
  warn: [
    <path key="t" d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />,
    <path key="l" d="M12 9v4" />,
    <path key="d" d="M12 17h.01" />
  ],
  danger: [<path key="a" d="M18 6 6 18" />, <path key="b" d="m6 6 12 12" />],
  nodata: [
    <circle key="c" cx="12" cy="12" r="10" />,
    <path key="q" d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />,
    <path key="d" d="M12 17h.01" />
  ]
};

// Dish states in the app's menu map onto the same five glyphs.
const ALIASES = { caution: "warn" };

function SafetyIcon({ tone, size = 16, strokeWidth = 2.2 }) {
  const glyph = GLYPHS[ALIASES[tone] || tone];
  if (!glyph) return null;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {glyph}
    </svg>
  );
}

export default SafetyIcon;
