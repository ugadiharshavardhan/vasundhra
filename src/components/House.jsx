import Link from "next/link";
import { getSiteSettings } from "@/lib/siteSettings";
import { optimizedSrc } from "@/lib/imageUrl";

import { ARCH } from "./CollectionArches";
import { GoldRule, Ground, Plate, TONE } from "./Folio";
import { StoryFilm } from "./StoryFilm";

/* The House.
   ══════════════════════════════════════════════════════════════════════

   The garden panel is not decoration behind this section — it is the
   section's proportions. The plate is 1774×887, so from lg the section is
   locked to 2:1 and the painting covers it exactly: nothing is cropped,
   both figures stand whole at the margins, and the content is laid out in
   the field of parchment they leave between them.

   That lock is `aspect-[2/1]`, which is a preferred height rather than a
   fixed one — if the type ever grows past it (a long translation, a large
   font-size preference) the section grows too and the plate crops a little
   rather than the words overflowing it.

   There is no rule along the top either. The pillars band above
   washes into this one on the folio's sheet, so the two meet on one ground
   and the plate simply begins — a hairline between them would draw the
   join the reader is not meant to notice.

   Because the section and the plate are the same shape, every horizontal
   position below can be read straight off the painting: the lady and her
   tree run out to about 15%, the pavilion and its peacock begin at about
   80%, and the three columns are placed in what is left. */

const ARCH_CLIP = "vdr-house-arch";

/* What the house wants said about itself, under the fold of the copy. The
   marks are drawn rather than set in a font: three glyphs at 26px is not
   worth a webfont, and these are the panel's own vocabulary — a lotus, a
   rosette, a pendant. */
const MARKS = [
  {
    label: ["Inspired by", "India's heritage"],
    path: (
      <>
        <path d="M13 21c0-5 3-9 3-9s3 4 3 9" />
        <path d="M13 21c0-5-3-9-3-9s-3 4-3 9" />
        <path d="M13 21V8" />
        <path d="M4 21h18" />
      </>
    ),
  },
  {
    label: ["Crafted for", "generations"],
    path: (
      <>
        <circle cx="13" cy="14" r="3.2" />
        <path d="M13 5.5v3.3M13 19.2v3.3M4.5 14h3.3M18.2 14h3.3" />
        <path d="M7 8l2.3 2.3M16.7 17.7L19 20M19 8l-2.3 2.3M9.3 17.7L7 20" />
      </>
    ),
  },
  {
    label: ["More than", "jewellery"],
    path: (
      <>
        <circle cx="13" cy="7" r="2.4" />
        <path d="M13 9.4v2.2" />
        <path d="M13 11.6c3.4 0 5.6 2.6 5.6 5.4S16.2 22 13 22s-5.6-2.2-5.6-5S9.6 11.6 13 11.6Z" />
      </>
    ),
  },
];

/* A four-petal mark, used beside the eyebrow and under the side note. */
function Floret({ className = "" }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 16 16"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      <path d="M8 2.4c1 2 1.6 2.6 3.6 3.6-2 1-2.6 1.6-3.6 3.6C7 7.6 6.4 7 4.4 6c2-1 2.6-1.6 3.6-3.6Z" />
      <path d="M8 9.6c.7 1.4 1.1 1.8 2.5 2.5-1.4.7-1.8 1.1-2.5 2.5-.7-1.4-1.1-1.8-2.5-2.5 1.4-.7 1.8-1.1 2.5-2.5Z" />
    </svg>
  );
}

export async function House() {
  const settings = await getSiteSettings();
  const poster = settings.veena_photo || "/photos/Vasundhara1544 1 1.jpg";

  return (
    <section
      id="our-story"
      aria-labelledby="house-heading"
      className="relative scroll-mt-[var(--header-h)] overflow-x-clip lg:aspect-[2/1]"
    >
      <Ground tone={TONE.heritage} />

      {/* The plate. It covers, and at 2:1 covering crops nothing — the
          section is cut to its shape rather than the other way round. It is
          the folio's ink-only garden: the paper between the figures is the
          page's own, and its top and foot are deckled into the sections
          either side. Below lg the section is far taller than 2:1 and
          covering would show only the empty garden between the figures, so
          the plate is width-locked across the head of the section and the
          words begin under its figures (see the padding below). */}
      <Plate
        name="garden"
        sizes="(min-width: 1024px) 100vw, 1px"
        className="hidden lg:block lg:inset-0 lg:h-full lg:w-full lg:object-cover lg:object-center"
      />

      {/* ── the phone's garden ───────────────────────────────────────────
          As in the arcade: the panorama is 2:1 and mostly empty garden, so
          on a phone it is not laid across the head of the section but cut
          into the two groups it is painted as, and those are set into
          opposite corners of the section with the words between them.

          Which corner each takes is the one it holds in the painting. The
          lady stands the full height of the sheet at its left, so she takes
          the head of the section; the chhatri sits low at its right over
          the hills, so it takes the foot. The section is wrapped from
          top-left to bottom-right, and the words and the film run down
          between them. */}
      <Plate
        name="garden-lady"
        sizes="(min-width: 1024px) 1px, (min-width: 420px) 9.5rem, 37vw"
        className="left-[-1rem] top-0 h-auto w-[clamp(5.5rem,37vw,9.5rem)] opacity-[0.82] lg:hidden"
      />
      <Plate
        name="garden-pavilion"
        sizes="(min-width: 1024px) 1px, (min-width: 420px) 10.5rem, 42vw"
        className="bottom-0 right-[-2rem] h-auto w-[clamp(6rem,42vw,10.5rem)] opacity-[0.82] lg:hidden"
      />

      {/* The manuscript page. The field the words and the arch stand in is
          lifted a shade toward ivory, as the middle of an old sheet stays
          paler than its handled margins, and ruled top and foot with a gold
          hairline, as a folio is ruled for its text. From lg, where the
          field is the painting's own. */}
      <div
        aria-hidden="true"
        className="folio-art inset-0"
        style={{
          background:
            "radial-gradient(ellipse 36% 46% at 49% 50%, rgba(252,246,234,.75), rgba(252,246,234,0) 72%)",
        }}
      />
      <GoldRule className="folio-art left-1/2 top-[5%] hidden h-2 w-[34%] -translate-x-1/2 opacity-70 lg:block" />
      <GoldRule className="folio-art bottom-[5%] left-1/2 hidden h-2 w-[34%] -translate-x-1/2 opacity-70 lg:block" />

      {/* Below lg this is ordinary flow. At lg every block is placed as a
          percentage of the section, which is legitimate here and nowhere
          else on the site: the section is cut to the plate's own 2:1, so a
          percentage across the section is a percentage across the
          painting, and these three numbers were read off it.

          Scanned in eight horizontal bands, the left artwork reaches 18.5%
          at the top, falls back to 9% in the middle, and comes forward
          again to 24% in the band from 75% down. The right begins at 99.9%
          above the halfway line and closes to 80.5% below it. Hence: words
          from 19%, the arch from 52% to about 79%, and the side note out at
          85% but kept in the upper third where that edge is still clear.

          Below lg the words no longer wait for a panorama to finish above
          them — there is none. The head of the section is the room the
          lady's tree wants over the heading, and it is cut to her rather
          than to the window: her height follows her own clamped width, so
          the padding is clamped on the same curve and the eyebrow lands
          just under her foliage at every width. Set to the window instead,
          it drifted down into her figure on a tablet and took the first
          half of "The house" with it.

          Below lg it is also read in the order a phone reader wants it: the
          heading, then the photograph, then the words that follow it. The
          column of words dissolves into this flex column there
          (display: contents), so the heading can be ordered first and the
          rest of the column last, either side of the arch. */}
      <div className="relative mx-auto flex h-full flex-col px-4 pb-14 pt-[clamp(4rem,27vw,7rem)] sm:px-8 sm:pb-16 lg:block lg:p-0">
        {/* ── the column of words ──────────────────────────────────────── */}
        <div className="contents lg:absolute lg:left-[19%] lg:top-1/2 lg:block lg:w-[27%] lg:-translate-y-1/2">
          <div className="order-first lg:order-none">
            <p className="stamp flex items-center gap-3 text-faint">
              <Floret className="h-3 w-3 shrink-0 text-earth/60" />
              <span>The house</span>
              <span className="h-px flex-1 bg-earth/25" />
            </p>

            <h2
              id="house-heading"
              className="mt-4 font-display text-section leading-[1.12] text-ink sm:mt-5"
            >
              Everything here begins as a{" "}
              <span className="italic text-earth">Story</span>
            </h2>
          </div>

          <div className="order-last mt-5 lg:order-none lg:mt-0">
            {/* Two lines and no more, as every description on the site is.
                "unset and set again" was a link to the jewellery once; clamped,
                it would sit hidden past the second line and still take a tab
                stop, so it is plain text now. The navigation goes there. */}
            <p className="prose-line mt-4 line-clamp-2 max-w-[46ch] text-sm text-soft sm:mt-5">
              The house takes its subjects from the places jewellery has always
              come from in India: the temple, the court, the village workshop.
              Stones are set so they can be unset and set again. Mounts are
              finished on the side no one sees. Nothing is glued, and nothing is
              built to be worn only once.
            </p>

            <Link
              href="/our-story"
              className="script group mt-5 inline-flex items-center gap-2.5 border border-earth/55 px-4 py-2 text-xs sm:px-6 sm:py-3 sm:text-sm text-earth transition-colors duration-300 hover:border-earth hover:bg-earth hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-earth sm:mt-7"
            >
              Our story
              <svg
                aria-hidden="true"
                focusable="false"
                viewBox="0 0 26 8"
                className="h-2 w-[26px] transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
              >
                <path
                  d="M0 4h20M16.6 1 20 4l-3.4 3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeLinecap="square"
                />
              </svg>
            </Link>

            {/* the three marks */}
            <ul className="mt-8 flex max-w-[30rem] items-stretch sm:mt-10">
              {MARKS.map((mark, i) => (
                <li
                  key={mark.label[0]}
                  className={`flex-1 px-3 text-center first:pl-0 last:pr-0 ${
                    i > 0 ? "border-l border-earth/20" : ""
                  }`}
                >
                  <svg
                    aria-hidden="true"
                    focusable="false"
                    viewBox="0 0 26 26"
                    className="mx-auto h-6 w-6 text-earth/70"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {mark.path}
                  </svg>
                  <p className="stamp mt-2.5 leading-[1.5] text-soft">
                    {mark.label[0]}
                    <br />
                    {mark.label[1]}
                  </p>
                </li>
              ))}
            </ul>

            {/* the closing line */}
            <div className="mt-8 sm:mt-10 lg:pl-[30%]">
              <span className="flex items-center gap-2 text-earth/35">
                <span className="h-px w-10 bg-current" />
                <Floret className="h-2.5 w-2.5" />
                <span className="h-px w-10 bg-current" />
              </span>
              <p className="mt-3 font-display text-[0.95rem] italic leading-[1.6] text-earth/85">
                “In every ornament,
                <br />a story continues.”
              </p>
            </div>
          </div>
        </div>

        {/* ── the plate in its arch ────────────────────────────────────── */}
        <div className="mt-8 lg:absolute lg:left-[52%] lg:top-1/2 lg:mt-0 lg:h-[80%] lg:-translate-y-1/2">
          <div className="relative mx-auto aspect-[2/3] w-full max-w-[22rem] lg:h-full lg:w-auto lg:max-w-none">
            {/* the film, inset so both rules stand off it. The photograph
                that used to stand here is its poster. */}
            <div
              className="absolute inset-[9px] overflow-hidden bg-tan"
              style={{ clipPath: `url(#${ARCH_CLIP})` }}
            >
              <StoryFilm
                poster={optimizedSrc(poster, 1080)}
                label="A film of the Vasundhara house and its heirloom jewellery"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
            </div>

            {/* the outer rule and the hairline inside it — the double gold
                frame the plate is set in */}
            <svg
              aria-hidden="true"
              focusable="false"
              viewBox="0 0 1 1"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full overflow-visible text-gold"
            >
              <path
                d={ARCH}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            {/* The inner hairline needs its own inset box: an svg given
                both an inset and `h-auto` collapses to nothing and paints
                as a stray rule across the photograph. */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-[5px]">
              <svg
                focusable="false"
                viewBox="0 0 1 1"
                preserveAspectRatio="none"
                className="h-full w-full overflow-visible text-gold/60"
              >
                <path
                  d={ARCH}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* ── the side note ───────────────────────────────────────────────
            Set against the plate's own right margin, above the pavilion.
            Hidden below lg, where there is no margin to set it in. */}
        <p className="hidden lg:absolute lg:left-[85%] lg:top-[20%] lg:block lg:w-[12%]">
          <span className="stamp block leading-[2] text-earth/75">
            Rooted
            <br />
            in heritage
            <br />
            worn for
            <br />
            tomorrow
          </span>
          <Floret className="mt-5 h-3.5 w-3.5 text-earth/45" />
        </p>
      </div>

      {/* one clip for the arch, as in the arcade */}
      <svg
        aria-hidden="true"
        focusable="false"
        className="absolute h-0 w-0 overflow-hidden"
      >
        <defs>
          <clipPath id={ARCH_CLIP} clipPathUnits="objectBoundingBox">
            <path d={ARCH} />
          </clipPath>
        </defs>
      </svg>
    </section>
  );
}
