// A drawn neighbourhood with ten restaurants, so people can try an answer and
// see what that much coverage looks like before keeping it.
import React from "react";

const BLOCKS = [
  [0, 0, 195, 154], [217, 0, 219, 154], [458, 0, 171, 154], [645, 0, 158, 154],
  [0, 176, 195, 149], [217, 176, 219, 149], [458, 176, 171, 149], [645, 176, 158, 149],
  [0, 347, 195, 153], [217, 347, 219, 153], [458, 347, 171, 153], [645, 347, 158, 153]
];
const PARK = 5;

// In the order they turn green, spread across the map rather than row by row.
const PLACES = [
  [110, 85], [547, 256], [321, 416], [542, 95], [717, 416],
  [95, 251], [331, 80], [717, 246], [110, 421], [717, 70]
];

// An answer is a percentage: 40 stands for "3 or 4" of the ten.
export const greenRange = (value) => {
  if (value === undefined || value === null) return null;
  const most = value / 10;
  return { sure: Math.max(0, most - 1), most };
};

export function Pin({ x, y, state }) {
  return (
    <g className={`sv-pin sv-pin--${state}`} transform={`translate(${x} ${y})`}>
      <circle r="30" />
      <path d={state === "grey" ? "M-13 0H13M0-13V13" : "M-13 1L-4 10L14-9"} />
    </g>
  );
}

export default function SurveyMap({ value, copy }) {
  const range = greenRange(value);
  const stateOf = (index) => {
    if (range && index < range.sure) return "green";
    if (range && index < range.most) return "maybe";
    return "grey";
  };
  const caption = !range ? copy.start : range.most === 0 ? copy.none : copy.some(range.most - 1, range.most);

  return (
    <figure className="sv-map">
      <svg viewBox="0 0 803 500" aria-hidden="true">
        <rect className="sv-map__street" width="803" height="500" />
        {BLOCKS.map(([x, y, w, h], i) => (
          <g key={`${x}-${y}`}>
            <rect className="sv-map__block" x={x} y={y} width={w} height={h} />
            <rect className={i === PARK ? "sv-map__park" : "sv-map__lot"} x={x + 30} y={y + 24} width={w - 60} height={h - 48} rx="8" />
          </g>
        ))}
        {PLACES.map(([x, y], i) => <Pin key={`${x}-${y}`} x={x} y={y} state={stateOf(i)} />)}
      </svg>
      <figcaption aria-live="polite">{caption}</figcaption>
    </figure>
  );
}
