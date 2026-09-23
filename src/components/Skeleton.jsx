import { BOOK_BOX, BOOK_FRAME } from "./SketchbookFrame";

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

/* ── the drifting wall ─────────────────────────────────────────────────
   Columns of portrait tiles, every other one dropped, which is the shape
   DriftWall settles into. The Gallery's fallback uses it while the route
   is on its way, and GalleryWall lays it under the wall until the first
   photographs have decoded — a wall of empty tiles drifting is worse than
   no wall, because the motion says it has arrived when it has not.

   The tile sizes are GalleryWall's own (124×164 on a phone, 172×228 from
   sm), so nothing changes size when the real tiles take over. */
export function SkeletonWall({ columns = 6, className = "" }) {
  return (
    <div className={`flex h-full items-center justify-center gap-4 overflow-hidden ${className}`}>
      {Array.from({ length: columns }, (_, i) => (
        <div
          key={i}
          className={`flex flex-none flex-col gap-4 ${i % 2 ? "translate-y-16" : ""}`}
        >
          {Array.from({ length: 3 }, (_, j) => (
            <SkeletonBox
              key={j}
              className="h-[164px] w-[124px] opacity-60 sm:h-[228px] sm:w-[172px]"
            />
          ))}
        </div>
      ))}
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
   PlateBrowser. The book stands in SketchbookFrame's own BOOK_FRAME box,
   imported rather than copied: the frame is an iframe with a fixed aspect,
   and a fallback of any other height would drop the page by the difference
   the moment the real one mounted — which is exactly what a copy would do
   the first time either was changed alone. */
export function SkeletonSketchbook({ tabs }) {
  return (
    <>
      {/* The title block, centred as CatalogueIntro is: the heading, then
          the caption between its two rules. There is no paragraph under it
          to stand in for — that was removed from both pages — and these
          paddings are CatalogueIntro's own, so the heading does not move
          when the real one arrives. */}
      <section className="bg-paper">
        <div className="mx-auto max-w-[84rem] px-4 pb-3 pt-7 text-center sm:px-8 sm:pt-8 md:pt-9 lg:px-10 lg:pb-4 lg:pt-10">
          <SkeletonLine className="mx-auto h-9 w-52 sm:h-12 sm:w-64 lg:h-16 lg:w-80" />
          <div className="mt-4 flex items-center justify-center gap-3 sm:gap-4">
            <SkeletonLine className="hidden h-px w-16 sm:block lg:w-24" />
            <SkeletonLine className="h-2.5 w-44 sm:w-56" />
            <SkeletonLine className="hidden h-px w-16 sm:block lg:w-24" />
          </div>
        </div>
      </section>

      {/* The same flex column the real page is, for the same reason: the
          book's box is the part that grows, and a SkeletonBook outside such
          a column has `md:h-full` of nothing to fill. */}
      <section className="bg-paper pb-12 pt-0 sm:pb-16 sm:pt-0 lg:pb-20 lg:pt-1">
        {/* the category tabs — "All" plus this group's own */}
        <div className="mx-auto w-full max-w-[84rem] px-6 sm:px-10">
          <ul className="flex flex-wrap items-stretch justify-center gap-2 sm:gap-3">
            {Array.from({ length: tabs + 1 }, (_, i) => (
              <li key={i}>
                <SkeletonBox className="h-[3.25rem] w-28 border border-hairline sm:h-[3.6rem] sm:w-36" />
              </li>
            ))}
          </ul>
        </div>

        <div className={`mt-3 lg:mt-4 ${BOOK_BOX}`}>
          <SkeletonBook />
        </div>
      </section>
    </>
  );
}

/* ── the book itself ───────────────────────────────────────────────────
   The open sketchbook, at the height SketchbookFrame gives its iframe, so
   the two are interchangeable: the route's fallback uses it while the page
   is on its way, and PlateBrowser lays it over the frame until the
   document inside has finished loading its own photographs. Between those
   two, a visitor never sees the blank cream rectangle the book is before
   it draws itself.

   It is the shape of the thing coming rather than a bar: two leaves on a
   spine, a plate on the left and its specification on the right. */
export function SkeletonBook({ className = "" }) {
  return (
    <div
      className={`${BOOK_FRAME} flex w-full items-center justify-center px-4 ${className}`}
    >
      <div className="flex aspect-[1.44/1] h-full max-h-full w-auto max-w-full overflow-hidden rounded-[3px] border border-hairline bg-[color-mix(in_srgb,var(--color-ink)_2%,var(--color-tan))] shadow-[0_18px_40px_-28px_rgba(74,52,30,0.6)]">
        {/* the left leaf: the photograph */}
        <div className="flex flex-1 items-center justify-center border-r border-hairline p-[6%]">
          <SkeletonBox className="aspect-[4/5] h-auto w-[72%] rounded-[2px]" />
        </div>

        {/* the right leaf: the plate number, the title, then the table */}
        <div className="flex-1 p-[6%]">
          <SkeletonLine className="h-2.5 w-24" />
          <div className="mt-4 space-y-2.5">
            <SkeletonLine className="h-4 w-[88%] sm:h-5" />
            <SkeletonLine className="h-4 w-[64%] sm:h-5" />
          </div>
          <div className="mt-6 space-y-3 border-t border-hairline pt-5">
            {["w-[46%]", "w-[38%]", "w-[52%]", "w-[42%]", "w-[58%]"].map((w, i) => (
              <div key={i} className="flex items-baseline gap-4">
                <SkeletonLine className="h-2.5 w-[30%] shrink-0" />
                <SkeletonLine className={`h-2.5 ${w}`} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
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
