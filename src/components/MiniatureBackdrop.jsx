import { Grain } from "./Folio";

/* The ground of the Jewellery and Wedding pages.
   ══════════════════════════════════════════════════════════════════════

   The same paper as the home page (bg-paper on the <main>, the folio's
   champagne) and its tooth, and nothing else.

   Miniatures used to stand at its edges and dissolve into it: the lady
   under her tree and the rider at the head of the page, then a bough and
   a pavilion down its sides, then the lotus ledge and the peacock on its
   chhatri at its foot. They were taken away in two passes, the head ones
   first and the rest after, and they are not to come back: the book is
   what these two pages are for, it is now nearly the height of the
   screen, and anything drawn in the margins beside it is competing with
   it rather than framing it.

   The page's <main> keeps the `folio` class. Nothing is laid in that
   stacking context any more except the grain, but the class is also what
   clips the page horizontally without opening a scrollbar. */
export function MiniatureGround() {
  return <Grain />;
}
