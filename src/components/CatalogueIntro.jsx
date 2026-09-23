/* The head of a catalogue page.
   ══════════════════════════════════════════════════════════════════════

   One block, shared by Jewellery and Wedding for the same reason the book
   under it is shared: two pages that teach the same thing should not be
   two pieces of code that can drift apart.

   It is centred, and that is a departure from the rest of the site, where
   headings hang on the left margin. The book under it is centred and the
   row of categories over that is centred, so a title hung left would be
   the one thing on the page off the axis everything else is built on.

   The ground itself is not drawn here. It belongs to the page, because it
   has to run on past this block and under the row of categories, which is
   in the section below; drawn from inside this one it would be cut off
   at its own bottom edge (see MiniatureGround).

   Two lines only: the name of the shelf and, on the rule, what it is for.
   There was a paragraph under them as well, saying in prose what the book
   below shows; it is gone. The book is what a visitor came for, and the
   shorter this block is the sooner they reach it.

   The caption under the rule is the one line of type on the page that
   says what the shelf is for rather than what is on it. It is set in
   small caps because that is what the house already uses for a standing
   label — the plate numbers in the book, the PLATES mark over the index —
   and it is on the rule, not above the heading, so it reads as the line
   under a title rather than as one more eyebrow. */
export function CatalogueIntro({ title, caption }) {
  return (
    <section className="relative isolate">
      {/* The column runs the page's full measure. It was held to 70vw at
          lg to keep clear of the miniatures that stood at the head of the
          page; nothing stands there now.

          The title sits close under the header, and the padding under it
          is small, because everything below — the categories and then the
          book — is meant to be on screen at once. It was pushed down up to
          17rem once, to sit in a painted arch, which left the whole top of
          the page empty and the book below the fold. */}
      <div className="relative mx-auto max-w-[84rem] px-4 pb-1.5 pt-4 text-center sm:px-8 sm:pt-5 md:pt-6 lg:px-10 lg:pb-2 lg:pt-7">
        <h1 className="mx-auto max-w-[16ch] text-display leading-[1.02]">{title}</h1>

        {/* The house mark, opened out to carry the caption: a lozenge on a
            hairline, with the rule broken either side of the words. It is
            one SVG rather than a flex row of borders and a span so that
            the rule, the lozenge and the type keep their proportions to
            each other at every width. */}
        <div className="mt-2.5 flex items-center justify-center gap-3 sm:gap-4">
          <Rule className="hidden h-2 w-16 flex-none text-earth/45 sm:block lg:w-24" />
          <p className="stamp text-soft">{caption}</p>
          <Rule
            className="hidden h-2 w-16 flex-none -scale-x-100 text-earth/45 sm:block lg:w-24"
          />
        </div>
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
