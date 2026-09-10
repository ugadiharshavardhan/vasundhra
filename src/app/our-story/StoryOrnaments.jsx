/* The drawings on the Our Story page.

   The line icons keep a hairline stroke and take their colour from
   `currentColor`. The silhouettes behind the hero and the consultation band
   do the same, so how faint they sit is decided by the page with a text
   colour rather than baked into each drawing. */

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

/* The chasing hammer crossed with a graver. Each is drawn upright about
   the centre and then turned, so the two cross at the middle. */
export function ToolsIcon({ className }) {
  return (
    <LineIcon viewBox="2 2 44 44" className={className}>
      <g transform="rotate(-40 24 24)">
        <path d="M22.8 16v26.8a1.2 1.2 0 0 0 2.4 0V16" />
        <path d="M16 7h18.5a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5H16l-4-3v-3Z" />
      </g>
      <g transform="rotate(40 24 24)">
        <path d="M21.8 17V8.5a2.2 2.2 0 0 1 4.4 0V17Z" />
        <path d="M22.4 17h3.2v2.4h-3.2Z" />
        <path d="M23.1 19.4V39l.9 3.6.9-3.6V19.4" />
      </g>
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

/* A pointed arch from x0 to x1: straight jambs up to the springing line,
   then two curves meeting at the apex. */
function arch(x0, x1, spring, apex, base) {
  const mid = (x0 + x1) / 2;
  const rise = spring - apex;
  const w = x1 - x0;
  return (
    `M${x0} ${base}V${spring}` +
    `C${x0} ${spring - rise * 0.55} ${mid - w * 0.28} ${apex + rise * 0.2} ${mid} ${apex}` +
    `C${mid + w * 0.28} ${apex + rise * 0.2} ${x1} ${spring - rise * 0.55} ${x1} ${spring}` +
    `V${base}`
  );
}

/* The palace wall ruled faintly behind the hero's left edge: a great arch
   and the two niches standing inside it. */
export function ArchScreen({ className }) {
  return (
    <svg
      viewBox="0 0 240 400"
      className={className}
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      preserveAspectRatio="xMinYMax meet"
    >
      <path d={arch(6, 234, 150, 12, 400)} />
      <path d={arch(18, 222, 158, 28, 400)} />
      <path d={arch(34, 112, 196, 100, 400)} />
      <path d={arch(43, 103, 202, 116, 400)} />
      <path d={arch(128, 206, 196, 100, 400)} />
      <path d={arch(137, 197, 202, 116, 400)} />
      <path d="M18 338h204M18 346h204" />
    </svg>
  );
}

/* A domed pavilion in silhouette: plinth, two minarets, two wings with
   their chhatris, and the hall under its onion dome with the great arch
   cut through it. */
export function PalaceSilhouette({ className }) {
  return (
    <svg
      viewBox="0 0 260 150"
      className={className}
      aria-hidden="true"
      focusable="false"
      fill="currentColor"
    >
      <path d="M0 150h260v-8H0Z" />
      <path d="M28 142V64h8v78ZM224 142V64h8v78Z" />
      <path d="M25 64c0-6 4-10 7-15 3 5 7 9 7 15ZM221 64c0-6 4-10 7-15 3 5 7 9 7 15Z" />
      <path d="M31.4 49v-7h1.2v7ZM227.4 49v-7h1.2v7Z" />
      <path d="M44 142v-42h40v42ZM176 142v-42h40v42Z" />
      <path d="M52 100c0-7 5-11 12-16 7 5 12 9 12 16ZM184 100c0-7 5-11 12-16 7 5 12 9 12 16Z" />
      <path
        fillRule="evenodd"
        d="M84 142V84h92v58ZM116 142v-24c0-8 6-13 14-17 8 4 14 9 14 17v24Z"
      />
      <path d="M100 84V73h60v11Z" />
      <path d="M96 73c0-18 14-28 24-36 4-3 7-7 10-12 3 5 6 9 10 12 10 8 24 18 24 36Z" />
      <path d="M129.2 26V13h1.6v13Z" />
    </svg>
  );
}

/* A lotus in full bloom, in silhouette. The petals overlap, and where
   they do the fill doubles, which is what draws them apart. */
export function LotusBloom({ className }) {
  return (
    <svg
      viewBox="0 0 140 70"
      className={className}
      aria-hidden="true"
      focusable="false"
      fill="currentColor"
    >
      <path d="M70 66C60 52 58 30 70 8c12 22 10 44 0 58Z" />
      <path d="M70 66C54 60 42 46 40 26c14 6 26 20 30 40Z" />
      <path d="M70 66c16-6 28-20 30-40-14 6-26 20-30 40Z" />
      <path d="M70 66C50 68 28 60 16 44c18-2 38 6 54 22Z" />
      <path d="M70 66c20 2 42-6 54-22-18-2-38 6-54 22Z" />
    </svg>
  );
}
