/* A handful of diamonds drifting down the page — the house's own ornament as
   ambience, replacing the butterfly that used to circle the wordmark.

   Three decisions carry it:

   1. SIX stones, not a snowfall. The brief is "very few", and it is also the
      only way this reads as jewellery rather than as weather: at a dozen or
      more the eye stops seeing individual cut stones and starts seeing
      confetti. Each one is placed by hand rather than randomised, so the
      spacing across the width is even and the server and client render the
      same markup — Math.random() here would hydrate differently and warn.
   2. Fall, sway and tumble are three separate elements with three unrelated
      durations. Nested that way they multiply instead of fighting over one
      transform property, and because no duration divides another the loop
      never phases up into a single visible repeat.
   3. The tumble is a rotateY under perspective, not a spin in the plane. A
      diamond rotated in-plane spends half its cycle upside down; turned about
      its vertical axis it foreshortens to a bright sliver and opens out
      again, which is what a real stone does as it catches the light.

   The field is fixed and sits UNDER the header (z-40 against the header's
   z-50), so stones emerge from behind the masthead rather than appearing out
   of nothing. pointer-events:none throughout — atmosphere must never sit
   between a pointer and a link. */

const DIAMONDS = [
  { left: "7%", size: 13, fall: 26, delay: -4, sway: 6.5, drift: 14, spin: 9, opacity: 0.24 },
  { left: "23%", size: 9, fall: 34, delay: -19, sway: 8.2, drift: 10, spin: 13, opacity: 0.16 },
  { left: "41%", size: 16, fall: 22, delay: -11, sway: 5.3, drift: 19, spin: 7, opacity: 0.28 },
  { left: "58%", size: 10, fall: 31, delay: -25, sway: 9.1, drift: 12, spin: 11, opacity: 0.18 },
  { left: "76%", size: 14, fall: 24, delay: -8, sway: 7.4, drift: 16, spin: 8, opacity: 0.26 },
  { left: "91%", size: 11, fall: 37, delay: -30, sway: 10.3, drift: 9, spin: 12, opacity: 0.15 },
];

/* A round brilliant, flat-shaded. Facets are drawn as filled polygons at
   stepped opacities rather than as hairlines: at 9–16px a line diagram silts
   up into a grey blob, whereas tonal facets still read as a cut stone. */
function Diamond({ className, style }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 22" fill="currentColor" aria-hidden="true">
      <polygon points="8,1 16,1 18.5,8 5.5,8" opacity="0.92" />
      <polygon points="8,1 5.5,8 1,8" opacity="0.55" />
      <polygon points="16,1 23,8 18.5,8" opacity="0.55" />
      <polygon points="1,8 9,8 12,21" opacity="0.8" />
      <polygon points="9,8 15,8 12,21" opacity="0.48" />
      <polygon points="15,8 23,8 12,21" opacity="0.8" />
    </svg>
  );
}

export function DiamondFall() {
  return (
    <div className="diamond-field" aria-hidden="true">
      {DIAMONDS.map((d) => (
        <span
          key={d.left}
          className="diamond-drop"
          style={{
            left: d.left,
            opacity: d.opacity,
            "--fall": `${d.fall}s`,
            "--delay": `${d.delay}s`,
          }}
        >
          <span className="diamond-sway" style={{ "--sway": `${d.sway}s`, "--drift": `${d.drift}px` }}>
            <Diamond className="diamond-stone text-brass" style={{ width: d.size, "--spin": `${d.spin}s` }} />
          </span>
        </span>
      ))}
    </div>
  );
}
