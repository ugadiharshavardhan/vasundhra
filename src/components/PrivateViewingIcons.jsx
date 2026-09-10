/* Drawings for the private viewing booking card.

   The three landmarks stand for the three salons (Charminar for Hyderabad,
   a Mughal gateway for Vijayawada, a temple gopuram for Visakhapatnam),
   drawn in the sandstone of the miniature plates. The rest are line icons
   that take their colour from `currentColor`. */

const SAND = "#ecd5b0";
const SAND_MID = "#ddbb8b";
const SAND_SHADE = "#c79e69";
const OPENING = "#a87a49";
const LINE = "#8f6436";

function Landmark({ children, className, title }) {
  return (
    <svg
      viewBox="0 0 80 64"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : "true"}
      focusable="false"
      fill="none"
      stroke={LINE}
      strokeWidth="0.8"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {title && <title>{title}</title>}
      {children}
    </svg>
  );
}

function Minaret({ x }) {
  /* One corner tower of the Charminar, drawn about its left edge `x`. */
  return (
    <g>
      <path d={`M${x} 62V16h7v46z`} fill={SAND_MID} />
      <path d={`M${x + 2.3} 62V18M${x + 4.7} 62V18`} strokeWidth="0.5" opacity="0.6" />
      <rect x={x - 1.6} y="29.5" width="10.2" height="2.6" rx="0.6" fill={SAND} />
      <rect x={x - 1.2} y="14.5" width="9.4" height="2.2" rx="0.6" fill={SAND} />
      <path d={`M${x + 1.5} 14.5V10h4v4.5`} fill={SAND_MID} />
      <path
        d={`M${x + 0.8} 10c0-2.4 1.3-3.8 2.7-5.6 1.4 1.8 2.7 3.2 2.7 5.6z`}
        fill={SAND_SHADE}
      />
      <path d={`M${x + 3.5} 4.4V1.5`} />
    </g>
  );
}

export function CharminarDrawing({ className, title }) {
  return (
    <Landmark className={className} title={title}>
      <path d="M8 62h64" />
      <Minaret x={17} />
      <Minaret x={56} />
      {/* the body and its upper arcade */}
      <path d="M24 62V24h32v38z" fill={SAND} />
      <path d="M23 24h34v-2.4H23z" fill={SAND_MID} />
      <path d="M24 30h32" />
      {[26.5, 32, 37.5, 43, 48.5].map((ax) => (
        <path
          key={ax}
          d={`M${ax} 29.5v-2.6c0-1.2 1-2 2.5-2.6 1.5.6 2.5 1.4 2.5 2.6v2.6z`}
          fill={OPENING}
          strokeWidth="0.5"
        />
      ))}
      {/* the great arch */}
      <path d="M29 62V44.5c0-6.5 4.9-10.4 11-12.9 6.1 2.5 11 6.4 11 12.9V62" fill={SAND_MID} />
      <path d="M32 62V45c0-5 3.6-8 8-10 4.4 2 8 5 8 10v17z" fill={OPENING} />
      <path d="M26 44h3M51 44h3" strokeWidth="0.5" />
    </Landmark>
  );
}

function Chhatri({ cx, base, w = 6 }) {
  /* A small domed pavilion centred on `cx`, standing on `base`. */
  const h = w * 0.9;
  return (
    <g>
      <path d={`M${cx - w / 2} ${base}v-2h${w}v2`} fill={SAND_MID} />
      <path
        d={`M${cx - w / 2 - 0.4} ${base - 2}c0-${h * 0.6} ${w * 0.3}-${h} ${w / 2 + 0.4}-${h + 0.6} ${w * 0.2} ${0.6} ${w / 2 + 0.4} ${h * 0.4} ${w / 2 + 0.4} ${h + 0.6}z`}
        fill={SAND_SHADE}
      />
      <path d={`M${cx} ${base - 2 - h - 0.6}v-2.2`} />
    </g>
  );
}

export function GatewayDrawing({ className, title }) {
  return (
    <Landmark className={className} title={title}>
      <path d="M4 62h72" />
      <path d="M6 62v-3h68v3" fill={SAND_MID} />
      {/* corner towers */}
      <path d="M9 59V24h7v35zM64 59V24h7v35z" fill={SAND_MID} />
      <Chhatri cx={12.5} base={24} w={7} />
      <Chhatri cx={67.5} base={24} w={7} />
      {/* the wall and its side arches */}
      <path d="M16 59V30h48v29z" fill={SAND} />
      <path d="M15.5 30h49v-2.4h-49z" fill={SAND_MID} />
      <path d="M19.5 59V46c0-3 2-4.8 4.5-6 2.5 1.2 4.5 3 4.5 6v13z" fill={OPENING} />
      <path d="M51.5 59V46c0-3 2-4.8 4.5-6 2.5 1.2 4.5 3 4.5 6v13z" fill={OPENING} />
      <Chhatri cx={24} base={27.6} w={5} />
      <Chhatri cx={56} base={27.6} w={5} />
      {/* the central gate, stood proud of the wall */}
      <path d="M30 59V21h20v38z" fill={SAND} />
      <path d="M29.4 21h21.2v-2.4H29.4z" fill={SAND_MID} />
      <path d="M33 59V38c0-4.6 3.1-7.4 7-9.2 3.9 1.8 7 4.6 7 9.2v21z" fill={OPENING} />
      <path d="M31.5 24.5h17" strokeWidth="0.5" />
      <Chhatri cx={40} base={18.6} w={7} />
    </Landmark>
  );
}

export function GopuramDrawing({ className, title }) {
  /* Tiers from the ground up: [bottom-left, bottom-right, top-left, top-right, bottom-y, top-y]. */
  const tiers = [
    [21, 59, 24, 56, 49, 42.5],
    [25, 55, 27.5, 52.5, 42.5, 36],
    [28.5, 51.5, 31, 49, 36, 29.5],
    [32, 48, 34, 46, 29.5, 23],
    [35, 45, 36.5, 43.5, 23, 17],
  ];
  return (
    <Landmark className={className} title={title}>
      <path d="M8 62h64" />
      {/* the base and its doorway */}
      <path d="M18 62V49h44v13z" fill={SAND} />
      <path d="M17.4 49h45.2v-1.6H17.4z" fill={SAND_MID} />
      <path d="M35.5 62v-7.5c0-2.4 2-4 4.5-4s4.5 1.6 4.5 4V62z" fill={OPENING} />
      <path d="M22 52.5v7M26 52.5v7M54 52.5v7M58 52.5v7" strokeWidth="0.5" opacity="0.7" />
      {tiers.map(([bl, br, tl, tr, by, ty], i) => (
        <g key={i}>
          <path d={`M${bl} ${by}L${tl} ${ty}H${tr}L${br} ${by}z`} fill={i % 2 ? SAND : SAND_MID} />
          <path d={`M${tl - 0.8} ${ty}h${tr - tl + 1.6}`} strokeWidth="1.1" />
          <path
            d={`M${(bl + br) / 2 - 1.2} ${by - 0.8}v-${by - ty - 2.2}h2.4v${by - ty - 2.2}`}
            fill={OPENING}
            strokeWidth="0.5"
          />
        </g>
      ))}
      {/* the barrel vault and its three kalasams */}
      <path d="M34 17c0-4 1.4-6 3.6-6h4.8c2.2 0 3.6 2 3.6 6z" fill={SAND_SHADE} />
      {[37, 40, 43].map((kx) => (
        <path
          key={kx}
          d={`M${kx} 11v-1.2m-1.1 0c0-1.3.5-2.2 1.1-2.9.6.7 1.1 1.6 1.1 2.9zM${kx} 7v-1.8`}
          fill={SAND_MID}
          strokeWidth="0.6"
        />
      ))}
    </Landmark>
  );
}

/* ── line icons ─────────────────────────────────────────────────────── */

function Line({ children, className, strokeWidth = 1.4 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

export const DiamondIcon = (props) => (
  <Line {...props}>
    <path d="M6.5 4h11l4 5.5L12 20.5 2.5 9.5z" />
    <path d="M2.5 9.5h19M9.5 4 8 9.5l4 11 4-11L14.5 4" />
  </Line>
);

export const ArmchairIcon = (props) => (
  <Line {...props}>
    <path d="M19 9V6.5A2.5 2.5 0 0 0 16.5 4h-9A2.5 2.5 0 0 0 5 6.5V9" />
    <path d="M3 16.5a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V11a2 2 0 0 0-4 0v2H7v-2a2 2 0 0 0-4 0z" />
    <path d="M5.5 18.5V20.5M18.5 18.5V20.5" />
  </Line>
);

export const StarIcon = (props) => (
  <Line {...props}>
    <path d="m12 3.2 2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17.1 6.6 20l1-6.1-4.4-4.3 6.1-.9z" />
  </Line>
);

export const CalendarIcon = (props) => (
  <Line {...props}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
    <path d="M8 3v4M16 3v4M3.5 10h17" />
  </Line>
);

export const ClockIcon = (props) => (
  <Line {...props}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </Line>
);

export const ChevronDownIcon = (props) => (
  <Line {...props}>
    <path d="m6 9 6 6 6-6" />
  </Line>
);

export const ArrowRightIcon = (props) => (
  <Line {...props}>
    <path d="M4.5 12h15M13.5 6l6 6-6 6" />
  </Line>
);

export const CheckIcon = (props) => (
  <Line {...props}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Line>
);

export function IndiaFlag({ className }) {
  return (
    <svg viewBox="0 0 18 12" className={className} aria-hidden="true" focusable="false">
      <rect width="18" height="4" fill="#ff9933" />
      <rect y="4" width="18" height="4" fill="#ffffff" />
      <rect y="8" width="18" height="4" fill="#138808" />
      <circle cx="9" cy="6" r="1.45" fill="none" stroke="#000080" strokeWidth="0.45" />
      <rect x="0.25" y="0.25" width="17.5" height="11.5" fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth="0.5" />
    </svg>
  );
}

/* The small lozenge that sits between two rules. */
export function OrnamentRule({ className }) {
  return (
    <div className={`flex items-center gap-4 ${className ?? ""}`} aria-hidden="true">
      <span className="h-px flex-1 bg-current opacity-35" />
      <svg viewBox="0 0 14 22" className="h-5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1">
        <path d="M7 1.5 12 11l-5 9.5L2 11z" />
        <path d="M7 5.5 9.6 11 7 16.5 4.4 11z" fill="currentColor" fillOpacity="0.25" />
        <path d="M7 1.5v19" strokeWidth="0.6" />
      </svg>
      <span className="h-px flex-1 bg-current opacity-35" />
    </div>
  );
}
