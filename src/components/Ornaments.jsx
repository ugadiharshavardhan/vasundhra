/* ══════════════════════════════════════════════════════════════════════
   Facet schematics.

   These are the page's ornament, and they are drawn to the real proportions
   of a round brilliant rather than invented: a 57% table, a 16.2% crown, a
   43.1% pavilion, eight kite facets, eight stars, sixteen upper girdles.
   Drawn as a jeweller's line diagram, not as a sparkle.

   Every stroke uses vectorEffect="non-scaling-stroke" so the hairline stays
   a hairline whether the diagram is set at 48px or 480px.
   ══════════════════════════════════════════════════════════════════════ */

import { Crest } from "./Logo";

const R = 100; // girdle radius; all proportions are expressed against it

const polar = (deg, radius) => {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [radius * Math.cos(rad), radius * Math.sin(rad)];
};

const TABLE_R = R * 0.57; // 57% table, the modern brilliant standard
const STAR_R = R * 0.76;

const eighths = [0, 1, 2, 3, 4, 5, 6, 7];

// Table octagon corners sit between the star points, at 22.5° + 45°k.
const tableCorner = (k) => polar(22.5 + 45 * k, TABLE_R);
const starPoint = (k) => polar(45 * k, STAR_R);
const girdleAt = (deg) => polar(deg, R);

export function BrilliantCrown({ className, title }) {
  const octagon = eighths.map((k) => tableCorner(k).map((n) => n.toFixed(2)).join(",")).join(" ");

  return (
    <svg
      className={className}
      viewBox="-108 -108 216 216"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      vectorEffect="non-scaling-stroke"
      role={title ? "img" : "presentation"}
      aria-label={title}
      aria-hidden={title ? undefined : "true"}
    >
      <circle cx="0" cy="0" r={R} vectorEffect="non-scaling-stroke" />
      <polygon points={octagon} vectorEffect="non-scaling-stroke" />

      {eighths.map((k) => {
        const [vx, vy] = tableCorner(k);
        const [gx, gy] = girdleAt(22.5 + 45 * k); // kite facet spine
        const [sx, sy] = starPoint(k);
        const [ex, ey] = girdleAt(45 * k); // upper-girdle division
        const [nvx, nvy] = tableCorner((k + 7) % 8); // the star's other shoulder

        return (
          <g key={k} vectorEffect="non-scaling-stroke">
            <line x1={vx} y1={vy} x2={gx} y2={gy} vectorEffect="non-scaling-stroke" />
            <line x1={sx} y1={sy} x2={ex} y2={ey} vectorEffect="non-scaling-stroke" />
            <line x1={vx} y1={vy} x2={sx} y2={sy} vectorEffect="non-scaling-stroke" />
            <line x1={nvx} y1={nvy} x2={sx} y2={sy} vectorEffect="non-scaling-stroke" />
          </g>
        );
      })}
    </svg>
  );
}

/* Side elevation, with the extension lines and ticks of a spec drawing.
   Depths are the textbook percentages of girdle diameter. */
const CROWN_H = R * 2 * 0.162;
const PAVILION_H = R * 2 * 0.431;
const GIRDLE_H = R * 2 * 0.015;

export function BrilliantProfile({ className, title }) {
  const tableY = -CROWN_H;
  const girdleY = 0;
  const beltY = GIRDLE_H;
  const culetY = beltY + PAVILION_H;
  const T = TABLE_R;

  return (
    <svg
      className={className}
      viewBox="-125 -50 250 165"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      role={title ? "img" : "presentation"}
      aria-label={title}
      aria-hidden={title ? undefined : "true"}
    >
      <g vectorEffect="non-scaling-stroke">
        {/* crown */}
        <line x1={-T} y1={tableY} x2={T} y2={tableY} vectorEffect="non-scaling-stroke" />
        <line x1={-T} y1={tableY} x2={-R} y2={girdleY} vectorEffect="non-scaling-stroke" />
        <line x1={T} y1={tableY} x2={R} y2={girdleY} vectorEffect="non-scaling-stroke" />
        {/* the two bezel breaks that make it read as faceted, not as a cone */}
        <line x1={-T * 0.36} y1={tableY} x2={-R * 0.54} y2={girdleY} vectorEffect="non-scaling-stroke" />
        <line x1={T * 0.36} y1={tableY} x2={R * 0.54} y2={girdleY} vectorEffect="non-scaling-stroke" />

        {/* girdle band */}
        <line x1={-R} y1={girdleY} x2={R} y2={girdleY} vectorEffect="non-scaling-stroke" />
        <line x1={-R} y1={beltY} x2={R} y2={beltY} vectorEffect="non-scaling-stroke" />
        <line x1={-R} y1={girdleY} x2={-R} y2={beltY} vectorEffect="non-scaling-stroke" />
        <line x1={R} y1={girdleY} x2={R} y2={beltY} vectorEffect="non-scaling-stroke" />

        {/* pavilion to culet */}
        <line x1={-R} y1={beltY} x2={0} y2={culetY} vectorEffect="non-scaling-stroke" />
        <line x1={R} y1={beltY} x2={0} y2={culetY} vectorEffect="non-scaling-stroke" />
        <line x1={-R * 0.5} y1={beltY} x2={0} y2={culetY} vectorEffect="non-scaling-stroke" />
        <line x1={R * 0.5} y1={beltY} x2={0} y2={culetY} vectorEffect="non-scaling-stroke" />
      </g>

      {/* dimension rule for total depth — the drawing's one annotation */}
      <g opacity="0.55" vectorEffect="non-scaling-stroke">
        <line x1={R + 14} y1={tableY} x2={R + 14} y2={culetY} vectorEffect="non-scaling-stroke" />
        <line x1={R + 9} y1={tableY} x2={R + 19} y2={tableY} vectorEffect="non-scaling-stroke" />
        <line x1={R + 9} y1={culetY} x2={R + 19} y2={culetY} vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}

/* A small solid lozenge — the girdle seen edge-on. Used to break rules and
   to mark the end of a passage. */
export function Lozenge({ className }) {
  return (
    <svg className={className} viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
      <path d="M6 0 L12 6 L6 12 L0 6 Z" />
    </svg>
  );
}

/* Hairline divider, broken at the centre by the house crest.

   The break used to be a plain rhombus — a shape that says "ornament" and
   nothing else. The crest is the same size and weight in the line but is
   the house's own mark, so the divider signs the page instead of just
   decorating it. It is taller than it is wide, so the rule takes its
   height from the crest rather than the other way round. */
export function FacetRule({ className }) {
  return (
    <div className={`flex items-center gap-5 ${className ?? ""}`} aria-hidden="true">
      <span className="h-px flex-1 bg-current" />
      <Crest className="h-7 w-auto shrink-0 sm:h-8" />
      <span className="h-px flex-1 bg-current" />
    </div>
  );
}

/* ── Two more cuts, so the four traditions are not four copies of one
      drawing. Each is the real facet arrangement for that cut. ───────── */

/* Step cut, seen from above: an emerald cut is concentric cut-corner
   rectangles, each step a facet row. */
export function EmeraldCut({ className, title }) {
  const w = 70;
  const h = 100;
  const corner = 22;

  const ring = (scale) => {
    const sw = w * scale;
    const sh = h * scale;
    const sc = corner * scale;
    return [
      [-sw + sc, -sh], [sw - sc, -sh], [sw, -sh + sc], [sw, sh - sc],
      [sw - sc, sh], [-sw + sc, sh], [-sw, sh - sc], [-sw, -sh + sc],
    ]
      .map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`)
      .join(" ");
  };

  const steps = [1, 0.78, 0.56, 0.34];
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];

  return (
    <svg
      className={className}
      viewBox="-92 -122 184 244"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      role={title ? "img" : "presentation"}
      aria-label={title}
      aria-hidden={title ? undefined : "true"}
    >
      {steps.map((scale) => (
        <polygon key={scale} points={ring(scale)} vectorEffect="non-scaling-stroke" />
      ))}

      {/* the corner facets that tie the steps together */}
      {corners.map(([sx, sy]) => (
        <line
          key={`${sx}${sy}`}
          x1={sx * (w - corner)}
          y1={sy * h}
          x2={sx * (w - corner) * 0.34}
          y2={sy * h * 0.34}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}

/* Rose cut: no table and no pavilion — a flat back under a dome of
   triangular facets. The oldest cut still in use. */
export function RoseCut({ className, title }) {
  const inner = R * 0.54;
  const sixths = [0, 1, 2, 3, 4, 5];

  const hexagon = sixths
    .map((k) => polar(60 * k, inner).map((n) => n.toFixed(2)).join(","))
    .join(" ");

  return (
    <svg
      className={className}
      viewBox="-108 -108 216 216"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      role={title ? "img" : "presentation"}
      aria-label={title}
      aria-hidden={title ? undefined : "true"}
    >
      <circle cx="0" cy="0" r={R} vectorEffect="non-scaling-stroke" />
      <polygon points={hexagon} vectorEffect="non-scaling-stroke" />

      {sixths.map((k) => {
        const [ix, iy] = polar(60 * k, inner);
        const [ox, oy] = polar(60 * k, R);
        const [mx, my] = polar(60 * k + 30, R); // between two crown facets
        return (
          <g key={k}>
            <line x1="0" y1="0" x2={ix} y2={iy} vectorEffect="non-scaling-stroke" />
            <line x1={ix} y1={iy} x2={ox} y2={oy} vectorEffect="non-scaling-stroke" />
            <line x1={ix} y1={iy} x2={mx} y2={my} vectorEffect="non-scaling-stroke" />
          </g>
        );
      })}
    </svg>
  );
}
