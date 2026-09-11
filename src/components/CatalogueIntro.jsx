/* The head of a catalogue page.
   ══════════════════════════════════════════════════════════════════════

   One block, shared by Jewellery and Wedding for the same reason the book
   under it is shared: two pages that teach the same thing should not be
   two pieces of code that can drift apart.

   It is centred, and that is a departure from the rest of the site, where
   headings hang on the left margin. The panel behind it decides that —
   the miniature is painted with a figure at each edge and clear parchment
   between them, so a heading set left lands on the lady. Centred, the
   whole block stands in the field the painter left for it.

   The panel itself is not drawn here. It belongs to the page, because it
   has to run on past this block and under the row of categories, which is
   in the section below; painted from inside this one it would be cut off
   at its own bottom edge.

   The caption under the rule is the one line of type on the page that
   says what the shelf is for rather than what is on it. It is set in
   small caps because that is what the house already uses for a standing
   label — the plate numbers in the book, the PLATES mark over the index —
   and it is on the rule, not above the heading, so it reads as the line
   under a title rather than as one more eyebrow. */
export function CatalogueIntro({ title, caption, blurb }) {
  return (
    <section className="relative isolate">
      {/* The column is held to 70vw at lg and to 42rem of measure inside
          that. 70vw is read off the painting itself: the lady and her tree
          run out to about 12% from the left and the rider's horse begins
          at about 86%, so 2 × (50 − 14) is the widest strip of clear
          parchment centred on the page. The arcade on the home page is cut
          to the same number, off the same plate.

          The title stands a short way under the header — 2.5rem on a phone,
          up to 5rem on a wide screen. It was pushed down up to 17rem once,
          to sit in the painted arch, which left the whole top of the page
          empty and the book below the fold. */}
      <div className="relative mx-auto max-w-[84rem] px-4 pb-6 pt-10 text-center sm:px-8 sm:pt-12 md:pt-14 lg:w-[70vw] lg:max-w-[72rem] lg:px-10 lg:pb-8 lg:pt-16 xl:pt-20">
        {/* Below lg the painting is drawn at its own proportion, so its
            figures stand right at the edges of this block on a phone. A soft
            pool of the painting's own ground sits under the words there, so
            they read over the parchment rather than through a tree. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 top-4 -z-10 bg-[radial-gradient(closest-side,rgba(239,228,210,0.96)_62%,rgba(239,228,210,0.7)_82%,rgba(239,228,210,0))] sm:top-6 lg:hidden"
        />

        <h1 className="mx-auto max-w-[16ch] text-display leading-[1.02]">{title}</h1>

        {/* The house mark, opened out to carry the caption: a lozenge on a
            hairline, with the rule broken either side of the words. It is
            one SVG rather than a flex row of borders and a span so that
            the rule, the lozenge and the type keep their proportions to
            each other at every width. */}
        <div className="mt-5 flex items-center justify-center gap-3 sm:gap-4">
          <Rule className="hidden h-2 w-16 flex-none text-earth/45 sm:block lg:w-24" />
          <p className="stamp text-soft">{caption}</p>
          <Rule
            className="hidden h-2 w-16 flex-none -scale-x-100 text-earth/45 sm:block lg:w-24"
          />
        </div>

        {blurb && (
          <p className="line-clamp-2 prose-line mx-auto mt-6 max-w-[46ch] text-body text-soft">
            {blurb}
          </p>
        )}
      </div>
    </section>
  );
}

/* Half of the mark in CollectionArches: the lozenge with the rule running
   out from one side of it. Mirrored with a scale on the second copy, so
   the pair closes on the caption. */
function Rule({ className }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 66 12"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      <path d="M0 6h44" />
      <path d="M62 1.5 65.6 6 62 10.5 58.4 6Z" />
      <path d="M53 6h2.6" />
    </svg>
  );
}
