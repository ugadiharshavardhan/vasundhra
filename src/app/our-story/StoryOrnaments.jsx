/* The drawings on the Our Story page.

   The line icons keep a hairline stroke and take their colour from
   `currentColor`, so the page decides their colour with a text colour
   rather than baking it into each drawing. */

function LineIcon({ viewBox, className, children }) {
  return (
    <svg
      viewBox={viewBox}
      className={className}
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

/* Five petals from one point, over a line of water. Each petal behind
   another is drawn only as far as the edge of the one in front of it. */
export function LotusIcon({ className }) {
  return (
    <LineIcon viewBox="0 0 48 40" className={className}>
      <path d="M24 5c-3.8 4.6-5.6 9.4-5.6 14.2 0 5 2.1 9.4 5.6 12.8 3.5-3.4 5.6-7.8 5.6-12.8C29.6 14.4 27.8 9.6 24 5Z" />
      <path d="M24 32c-6.2-.8-11.2-4.4-13.2-9.8-.6-1.7-.9-3.4-1-5.2 4.2.8 7.2 2.6 8.8 5" />
      <path d="M24 32c6.2-.8 11.2-4.4 13.2-9.8.6-1.7.9-3.4 1-5.2-4.2.8-7.2 2.6-8.8 5" />
      <path d="M24 32c-7.4 1.6-14.6-.4-19.6-5.6 3.6-1.4 7.8-1.4 11.4 2.4" />
      <path d="M24 32c7.4 1.6 14.6-.4 19.6-5.6-3.6-1.4-7.8-1.4-11.4 2.4" />
      <path d="M13 36.5c3.6-1 7.2-1.4 11-1.4s7.4.4 11 1.4" />
    </LineIcon>
  );
}

/* A round brilliant in elevation: table, crown facets, pavilion. */
export function DiamondIcon({ className }) {
  return (
    <LineIcon viewBox="0 0 48 40" className={className}>
      <path d="M13 6h22l7.5 9.5L24 35 5.5 15.5Z" />
      <path d="M5.5 15.5h37" />
      <path d="m13 6 5 9.5L24 6l6 9.5L35 6" />
      <path d="m18 15.5 6 19.5 6-19.5" />
    </LineIcon>
  );
}

const EIGHTHS = [0, 45, 90, 135, 180, 225, 270, 315];

/* An eight-petalled rosette, with a second ring of petals set between the
   first. */
export function RosetteIcon({ className }) {
  return (
    <LineIcon viewBox="2 2 44 44" className={className}>
      {EIGHTHS.map((angle) => (
        <path
          key={angle}
          transform={`rotate(${angle} 24 24)`}
          d="M24 20.6c-2.4-3-3.2-6.8-2.4-10.6.5-2 1.3-3.8 2.4-5.4 1.1 1.6 1.9 3.4 2.4 5.4.8 3.8 0 7.6-2.4 10.6Z"
        />
      ))}
      {EIGHTHS.map((angle) => (
        <path
          key={angle}
          transform={`rotate(${angle + 22.5} 24 24)`}
          d="M24 20.8c-1.2-1.6-1.6-3.6-1.1-5.6.2-.9.6-1.8 1.1-2.6.5.8.9 1.7 1.1 2.6.5 2 .1 4-1.1 5.6Z"
        />
      ))}
      <circle cx="24" cy="24" r="2.8" />
    </LineIcon>
  );
}

export function ArrowIcon({ className }) {
  return (
    <LineIcon viewBox="0 0 22 10" className={className}>
      <path d="M1 5h19M16.2 1.4 20 5l-3.8 3.6" />
    </LineIcon>
  );
}
