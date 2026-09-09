/* The loading skeletons.
   ══════════════════════════════════════════════════════════════════════

   One vocabulary, used by every route's loading.js. A skeleton's job is to
   hold the shape of the page that is coming, so nothing jumps when the
   real thing arrives — which means each route's fallback repeats that
   route's own containers, not a generic card grid. The measurements below
   are the site's, not invented: `max-w-[84rem] px-4 sm:px-8 lg:px-10` is
   what every page body is set in, and the mastheads all open on the same
   `pt-12 sm:pt-16 md:pt-20 lg:pt-24`.

   Two tones and no more. `tan` is the palette's tinted paper and stands in
   for anything that will be a photograph; `hairline` is the ink at 14% and
   stands in for type and rules. Nothing here introduces a grey: a neutral
   placeholder on this cream would read as a hole in the page.

   The pulse is set once on a wrapper rather than per shape, so a screen
   breathes as one surface instead of flickering in pieces, and it stops
   entirely under prefers-reduced-motion. */

/* A bar standing in for a line of type. Height is the caller's business —
   these have to match the type they replace, and the site runs from
   `text-micro` to `text-display`. */
export function SkeletonLine({ className = "" }) {
  return <div className={`bg-hairline ${className}`} />;
}

/* A panel standing in for a photograph, a video, or the book.

   Plain `tan` sits only about eleven units off `paper`, which is right for
   a raised sheet and too quiet for a placeholder — a row of tab-sized
   boxes in it read as nothing at all. This is the same tan with a little
   ink mixed into it, the way `bark` is `earth` deepened, so the shapes
   register without a grey entering the palette. */
const BOX_TONE = "color-mix(in srgb, var(--color-ink) 5%, var(--color-tan))";

export function SkeletonBox({ className = "" }) {
  return <div style={{ background: BOX_TONE }} className={className} />;
}

/* The wrapper every fallback returns.

   role="status" with a name is what a screen reader announces instead of
   reading out a page of empty boxes, which is also why every shape inside
   is hidden from the accessibility tree. */
export function SkeletonScreen({ label, className = "", pulse = true, children }) {
  /* `pulse={false}` hands the breathing back to the caller, for a screen
     that has a full-bleed ground of its own. The home page's hero is a
     dark video, so its fallback is a dark panel — and pulsing a panel that
     size turns the whole viewport on and off. There, only the shapes
     inside it should move. */
  const body = pulse ? (
    <div className="animate-pulse motion-reduce:animate-none">{children}</div>
  ) : (
    children
  );

  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="sr-only">{label}</span>
      <div aria-hidden="true">{body}</div>
    </div>
  );
}

/* ── the masthead ──────────────────────────────────────────────────────
   Every page but the home page opens with one: an optional stamped
   eyebrow, a display-size heading, and sometimes a lede under it. The
   widths differ by page — 84rem for most, 78rem for News and Experience —
   so that is a parameter rather than a constant. */
export function SkeletonMasthead({
  eyebrow = false,
  lede = 0,
  width = "max-w-[84rem]",
  className = "pb-8",
}) {
  return (
    <section className="bg-paper">
      <div
        className={`mx-auto ${width} px-4 pt-12 sm:px-8 sm:pt-16 md:pt-20 lg:px-10 lg:pt-24 ${className}`}
      >
        {eyebrow && <SkeletonLine className="h-2.5 w-36" />}

        {/* `text-display` tops out at 4.4rem, and the heading is capped at
            16ch on most of these pages. */}
        <SkeletonLine
          className={`h-9 w-[min(20rem,72%)] sm:h-12 sm:w-[min(26rem,62%)] lg:h-16 lg:w-[min(32rem,52%)] ${
            eyebrow ? "mt-4" : ""
          }`}
        />

        {lede > 0 && (
          <div className="mt-6 max-w-[54ch] space-y-3 sm:mt-10">
            {Array.from({ length: lede }, (_, i) => (
              <SkeletonLine
                key={i}
                className={`h-3.5 ${i === lede - 1 ? "w-[58%]" : "w-full"}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* ── a photograph with a caption under it ──────────────────────────────
   The Gallery grid and the home page's archive strip are both this shape,
   at 4:5, so the two fallbacks share it. */
export function SkeletonPlate({ className = "", ratio = "aspect-[4/5]" }) {
  return (
    <div className={className}>
      <SkeletonBox className={`w-full ${ratio}`} />
      <div className="mt-3 flex items-baseline justify-between gap-4 border-t border-hairline pt-3 sm:mt-4">
        <SkeletonLine className="h-3 w-40" />
        <SkeletonLine className="h-3 w-10 shrink-0" />
      </div>
    </div>
  );
}

/* ── a run of prose under a rule ───────────────────────────────────────
   Our story, Privacy and Terms are all built out of these: a heading on a
   hairline, then paragraphs. */
export function SkeletonProseBlock({ lines = 4, className = "" }) {
  return (
    <div className={`border-t border-hairline pt-6 sm:pt-8 ${className}`}>
      <SkeletonLine className="h-5 w-[min(18rem,60%)] sm:h-6" />
      <div className="mt-4 max-w-[62ch] space-y-3 sm:mt-5">
        {Array.from({ length: lines }, (_, i) => (
          <SkeletonLine
            key={i}
            className={`h-3 ${i === lines - 1 ? "w-[45%]" : "w-full"}`}
          />
        ))}
      </div>
    </div>
  );
}

/* ── the sketchbook ────────────────────────────────────────────────────
   Jewellery and Wedding are the same screen with a different three or
   four categories in it, so they share a fallback the way they share
   PlateBrowser. The book's height is copied from SketchbookFrame's own
   default class: the frame is an iframe with a fixed aspect, and a
   fallback of any other height would drop the page by the difference the
   moment the real one mounted. */
export function SkeletonSketchbook({ tabs }) {
  return (
    <>
      <section className="bg-paper">
        <div className="mx-auto max-w-[84rem] px-4 pb-2 pt-12 sm:px-8 sm:pt-16 md:pt-20 lg:px-10 lg:pt-28">
          <SkeletonLine className="h-9 w-52 sm:h-12 sm:w-64 lg:h-16 lg:w-80" />
        </div>
      </section>

      <section className="bg-paper pb-12 pt-6 sm:pb-16 sm:pt-10 lg:pb-28 lg:pt-16">
        {/* the category tabs — "All" plus this group's own */}
        <div className="mx-auto max-w-[84rem] px-6 sm:px-10">
          <ul className="flex flex-wrap items-stretch justify-center gap-2 sm:gap-3">
            {Array.from({ length: tabs + 1 }, (_, i) => (
              <li key={i}>
                <SkeletonBox className="h-[3.25rem] w-28 border border-hairline sm:h-[3.6rem] sm:w-36" />
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 lg:mt-10">
          <SkeletonBox className="h-[calc(100vw/1.44+10.5rem)] w-full md:h-[min(46rem,calc(100svh-var(--header-h)))]" />
        </div>

        {/* the index under it */}
        <div className="mx-auto mt-12 max-w-[84rem] px-4 sm:mt-16 sm:px-8 lg:mt-20 lg:px-10">
          <div className="flex items-baseline justify-between gap-6">
            <SkeletonLine className="h-2.5 w-16" />
            <SkeletonLine className="h-3 w-20" />
          </div>

          <ol className="mt-5 border-t border-hairline">
            {Array.from({ length: 8 }, (_, i) => (
              <li key={i} className="border-b border-hairline">
                <div className="grid w-full grid-cols-[2.5rem_1fr] items-baseline gap-x-4 gap-y-1 px-3 py-4 sm:grid-cols-[3.5rem_1fr_auto] sm:gap-x-8 sm:px-5">
                  <SkeletonLine className="h-3 w-6" />
                  <SkeletonLine className="h-3.5 w-[min(24rem,80%)]" />
                  <SkeletonLine className="hidden h-3 w-24 sm:block" />
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}

/* ── the legal pages ───────────────────────────────────────────────────
   Privacy and Terms are the same page with different words in it: an
   eyebrowed masthead on a bottom rule, then numbered sections divided by
   hairlines, then the contact panel. Only the number of sections differs,
   so it is the one parameter. */
export function LegalPageSkeleton({ label, sections }) {
  return (
    <SkeletonScreen label={label}>
      <main className="min-h-screen bg-paper">
        <section className="border-b border-hairline bg-paper">
          <div className="mx-auto max-w-[84rem] px-4 pb-12 pt-12 sm:px-8 sm:pt-16 md:pt-20 lg:px-10 lg:pt-24">
            <div className="max-w-[48rem]">
              <SkeletonLine className="h-2.5 w-32" />
              <SkeletonLine className="mt-3 h-9 w-[min(24rem,78%)] sm:h-12 lg:h-16" />
              <div className="mt-6 max-w-[56ch] space-y-3">
                <SkeletonLine className="h-3.5 w-full" />
                <SkeletonLine className="h-3.5 w-[64%]" />
              </div>
            </div>
          </div>
        </section>

        <section className="bg-paper">
          <div className="mx-auto max-w-[84rem] px-4 py-12 sm:px-8 sm:py-16 md:py-20 lg:px-10 lg:py-24">
            <div className="max-w-[50rem] divide-y divide-hairline">
              {Array.from({ length: sections }, (_, i) => (
                <article key={i} className="py-10 first:pt-0 last:pb-0 sm:py-12">
                  <SkeletonLine className="h-2.5 w-24" />
                  <SkeletonLine className="mt-3 h-5 w-[min(20rem,72%)] sm:h-6" />
                  <div className="mt-5 space-y-3">
                    {Array.from({ length: 4 }, (_, j) => (
                      <SkeletonLine
                        key={j}
                        className={`h-3 ${j === 3 ? "w-[52%]" : "w-full"}`}
                      />
                    ))}
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-16 max-w-[46rem] border border-hairline bg-leaf/40 p-8 sm:p-10">
              <SkeletonLine className="h-4 w-44" />
              <div className="mt-4 space-y-3">
                <SkeletonLine className="h-3 w-full" />
                <SkeletonLine className="h-3 w-[58%]" />
              </div>
            </div>
          </div>
        </section>
      </main>
    </SkeletonScreen>
  );
}
