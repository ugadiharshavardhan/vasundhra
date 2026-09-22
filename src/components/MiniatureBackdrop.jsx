import { Grain, Motif } from "./Folio";

/* The ground of the Jewellery and Wedding pages.
   ══════════════════════════════════════════════════════════════════════

   The same paper as the home page (bg-paper on the <main>, the folio's
   champagne), with the home page's own miniatures standing at its edges
   and dissolving into it: the lady under her tree and the rider at the
   head of the page, a bough and a pavilion down its sides, and the lotus
   ledge and the peacock on its chhatri at its foot. Each is a <Motif>, so
   it is multiplied into the paper, drawn a little toward its sepia and
   faded out from its middle on every side (see .folio-motif in
   globals.css): none of them ever shows an edge, and the middle of the
   page, where the title and the book stand, is clear paper.

   It replaces a single painted plate (/miniatures/jewellerypagebg.png)
   stretched over the whole page, which had a paper of its own that was
   not the home page's.

   The page's <main> must carry the `folio` class: it is the stacking
   context the motifs (z-index -2) and the grain (-1) are laid in, above
   the paper and under the content. */
export function MiniatureGround() {
  return (
    <>
      {/* the head of the page, either side of the title */}
      <Motif
        name="lady-tree"
        opacity={0.62}
        sizes="(min-width: 1024px) 18vw, 30vw"
        className="-left-[7%] top-0 w-[34vw] sm:-left-[4%] sm:w-[24vw] lg:-left-[2%] lg:w-[18vw] lg:max-w-[22rem]"
      />
      <Motif
        name="rider"
        opacity={0.62}
        sizes="(min-width: 1024px) 18vw, 30vw"
        className="-right-[8%] top-0 w-[34vw] sm:-right-[4%] sm:w-[24vw] lg:-right-[2%] lg:top-[1%] lg:w-[18vw] lg:max-w-[22rem]"
      />

      {/* down the sides of the book, where the margins are wide enough */}
      <Motif
        name="bough-dome"
        flip
        opacity={0.5}
        sizes="16vw"
        className="-left-[2%] top-[44%] hidden w-[16vw] max-w-[19rem] lg:block"
      />
      <Motif
        name="pavilion-tower"
        opacity={0.5}
        sizes="12vw"
        className="-right-[1%] top-[40%] hidden w-[12vw] max-w-[14rem] lg:block"
      />

      {/* the foot of the page */}
      <Motif
        name="lotus-ledge"
        opacity={0.6}
        sizes="(min-width: 1024px) 15vw, 30vw"
        className="-left-[4%] bottom-0 w-[30vw] sm:w-[22vw] lg:-left-[1%] lg:w-[15vw] lg:max-w-[17rem]"
      />
      <Motif
        name="peacock-chhatri"
        opacity={0.6}
        sizes="(min-width: 1024px) 16vw, 32vw"
        className="-right-[5%] bottom-0 w-[32vw] sm:w-[22vw] lg:-right-[1%] lg:w-[16vw] lg:max-w-[18rem]"
      />

      <Grain />
    </>
  );
}
