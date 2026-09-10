import Image from "next/image";
import Link from "next/link";
import { Crest } from "@/components/Logo";
import { getFounders } from "@/lib/founders";
import { canOptimize } from "@/lib/imageUrl";
import { getSiteSettings } from "@/lib/siteSettings";
import { STORY_PALETTE } from "./palette";
import {
  ArchScreen,
  ArrowIcon,
  DiamondIcon,
  LotusBloom,
  LotusIcon,
  PalaceSilhouette,
  RosetteIcon,
  ToolsIcon,
} from "./StoryOrnaments";

export const metadata = {
  title: "Our Story",
  description:
    "Rooted in heritage, crafted for generations — the family, the founders and the craftsmanship behind Vasundhara Diamond Roof.",
};

/* Colours come from STORY_PALETTE (./palette.js) as --story-* properties
   set on <main>.

   Headings are set in the Baskerville of the running text, as the design
   has them. globals.css pins h1–h6 to var(--font-futura) with an
   !important in the base layer, which no utility can outrank, so the
   variable is re-pointed on the heading itself instead. */
const SERIF =
  "font-normal text-(--story-ink) [--font-futura:var(--font-baskerville)]";

/* The small tracked capitals over each heading. A <span>, never a <p>:
   globals.css sets every paragraph in Baskerville with an !important. */
const EYEBROW =
  "font-futura block text-[clamp(0.6rem,0.76vw,0.7rem)] uppercase leading-none tracking-[0.42em] text-(--story-gold)";

const SECTION_TITLE = "text-[clamp(1.6rem,2.65vw,2.4rem)] leading-[1.18]";
const BODY = "text-[clamp(0.92rem,1.18vw,1.06rem)] leading-[1.65]";

const BUTTON =
  "font-futura group inline-flex items-center gap-3 bg-(--story-bronze) px-6 py-3 text-[clamp(0.66rem,0.83vw,0.75rem)] uppercase tracking-[0.22em] text-(--story-sheet) transition-colors duration-300 hover:bg-(--story-bronze-deep) sm:px-7 sm:py-3.5";

const BUTTON_ARROW =
  "h-2.5 w-[1.1rem] transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0";

/* A photograph that runs to the edge of the screen fades into the ground
   on the side that meets the words. Below lg it stacks above them, so it
   fades downward there instead. */
const FADE_DOWN =
  "bg-[linear-gradient(to_top,var(--story-ground),transparent_32%)]";

const PILLARS = [
  { Icon: LotusIcon, title: "Generations", note: "Of trust" },
  { Icon: DiamondIcon, title: "Timeless Designs", note: "For every era" },
  { Icon: RosetteIcon, title: "A Heritage", note: "That endures" },
];

const CRAFT = [
  { Icon: LotusIcon, label: ["Authentic", "Traditions"] },
  { Icon: ToolsIcon, label: ["Exceptional", "Craftsmanship"] },
  { Icon: DiamondIcon, label: ["Enduring", "Beauty"] },
];

/* The faint scene either side of the consultation band: a figure from the
   miniatures, a pavilion, and a lotus at its foot. The right-hand one is
   the same scene turned about. */
function BandScene({ className = "" }) {
  return (
    <div className={`absolute inset-y-0 w-[34%] ${className}`}>
      <Image
        src="/miniatures/cutouts/lady-parrot.webp"
        alt=""
        width={464}
        height={868}
        sizes="8rem"
        className="absolute bottom-0 left-[4%] hidden h-[94%] w-auto opacity-[0.1] mix-blend-multiply grayscale sepia md:block"
      />
      <PalaceSilhouette className="absolute bottom-0 left-[26%] h-[64%] w-auto text-(--story-gold)/[0.11]" />
      <LotusBloom className="absolute -bottom-1 left-[62%] hidden h-[34%] w-auto text-(--story-gold)/[0.13] sm:block" />
    </div>
  );
}

/* A founder's portrait in the page's arch. No portraits have been supplied
   yet, so an empty arch holds the house crest; give a founder an `image` in
   the dashboard and the arch takes the photograph instead. */
function FounderPortrait({ person }) {
  return (
    <div className="relative mx-auto aspect-[4/5] w-[40%] max-w-[9.5rem] overflow-hidden rounded-t-full sm:w-[52%] bg-[radial-gradient(circle_at_50%_60%,var(--story-sheet),var(--story-band)_75%)]">
      {person.image ? (
        <Image
          src={person.image}
          alt={person.alt || person.name}
          fill
          sizes="10rem"
          className="object-cover object-top"
          unoptimized={!canOptimize(person.image)}
        />
      ) : (
        <div className="flex h-full items-center justify-center pt-[16%]">
          <Crest title="" className="h-[40%] w-auto text-(--story-gold)/40" />
        </div>
      )}
    </div>
  );
}

export default async function OurStoryPage() {
  const [settings, founders] = await Promise.all([
    getSiteSettings(),
    getFounders(),
  ]);
  const familyPhoto = settings?.family_photo || "/Vasundhara4977.webp";
  const familyAlt =
    settings?.family_photo_alt ||
    "The Kasaraneni family — founders of Vasundhara Diamond Roof";

  return (
    /* The header is transparent at the top of this page, so the page is
       drawn up underneath it: the ivory runs to the top of the screen and
       the hero takes the header's height back as padding. */
    <main
      style={STORY_PALETTE}
      className="-mt-[var(--header-h)] bg-(--story-ground) text-(--story-text)"
    >
      {/* ══════════════════════════════════════════════════════════════════
          THE HERO
          ══════════════════════════════════════════════════════════════════ */}
      <section
        aria-labelledby="story-heading"
        className="relative isolate overflow-hidden pt-[var(--header-h)]"
      >
        <div className="relative flex flex-col border-t border-(--story-line)/70 lg:min-h-[clamp(24rem,32vw,34rem)] lg:flex-row lg:items-center">
          <ArchScreen className="pointer-events-none absolute bottom-0 left-0 -z-10 hidden h-full w-auto text-(--story-gold)/[0.14] lg:block" />

          {/* The photograph is a full-length portrait and the design wants
              her from the head to the waist, so it is drawn a quarter larger
              about her face. */}
          <div className="relative aspect-[5/4] w-full overflow-hidden sm:aspect-[16/9] lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[53%]">
            <Image
              src="/our-story/hero-bride.jpg"
              alt="A bride in a gold silk sari and temple jewellery, standing in a carved stone corridor"
              fill
              preload
              sizes="(min-width: 1024px) 66vw, 100vw"
              className="origin-[50%_20%] scale-[1.2] object-cover object-[50%_18%] sm:scale-100 lg:scale-[1.25]"
            />
            {/* the dark edge that carries the side line */}
            <div
              aria-hidden="true"
              className="absolute inset-y-0 right-0 w-1/2 bg-[linear-gradient(to_left,rgba(34,22,12,0.5),transparent)]"
            />
            <div
              aria-hidden="true"
              className={`absolute inset-0 ${FADE_DOWN} lg:bg-[linear-gradient(to_right,var(--story-ground)_0%,color-mix(in_srgb,var(--story-ground)_72%,transparent)_12%,transparent_36%)]`}
            />
            <span className="font-futura absolute right-[7%] top-[36%] text-[clamp(0.6rem,0.76vw,0.7rem)] uppercase leading-[2.1] tracking-[0.34em] text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.45)] lg:top-[40%]">
              Tradition
              <br />
              lives
              <br />
              beautifully
            </span>
          </div>

          <div className="mx-auto w-full max-w-[84rem] px-4 pb-14 sm:px-8 lg:px-10 lg:py-12">
            <div className="lg:ml-[9%] lg:max-w-[28rem]">
              <span className={EYEBROW}>A legacy in gold</span>
              <h1
                id="story-heading"
                className={`${SERIF} mt-4 text-[clamp(2.5rem,5vw,4.5rem)] leading-[1.02] lg:mt-5`}
              >
                Our Story
              </h1>
              {/* Three lines, as the design sets it — the one lede on the
                  site allowed a third. The measure is in em so the lines
                  break in the same places at every size: after
                  "generations." and after "beauty". */}
              <p className="mt-4 line-clamp-3 max-w-[19em] text-[clamp(0.95rem,1.25vw,1.125rem)] leading-[1.6] lg:mt-5">
                Rooted in heritage, crafted for generations. Vasundhara is a
                celebration of timeless beauty and enduring values.
              </p>

              <div className="mt-7 inline-flex flex-col items-center lg:mt-8">
                <a href="#family" className={BUTTON}>
                  Our heritage
                  <ArrowIcon className={BUTTON_ARROW} />
                </a>
                <a
                  href="#pillars"
                  className="mt-7 hidden flex-col items-center gap-2.5 text-(--story-gold) lg:flex"
                >
                  <span className="font-futura text-[0.58rem] uppercase tracking-[0.34em]">
                    Scroll
                  </span>
                  <span aria-hidden="true" className="h-7 w-px bg-current opacity-60" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          THE THREE PILLARS
          ══════════════════════════════════════════════════════════════════ */}
      <section
        id="pillars"
        aria-label="What the house stands for"
        className="border-y border-(--story-line) bg-(--story-sheet)"
      >
        <ul className="mx-auto grid max-w-[84rem] grid-cols-1 px-4 sm:grid-cols-3 sm:px-8 lg:px-10">
          {PILLARS.map(({ Icon, title, note }, i) => (
            <li
              key={title}
              className={`relative mx-auto flex w-full max-w-[17rem] items-center gap-5 py-5 sm:max-w-none sm:flex-col sm:justify-center sm:gap-3 sm:py-8 sm:text-center lg:flex-row lg:gap-6 lg:py-[clamp(1.75rem,2.9vw,2.6rem)] lg:text-left ${
                i > 0 ? "border-t border-(--story-line) sm:border-t-0" : ""
              }`}
            >
              {i > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1/2 hidden h-12 w-px -translate-y-1/2 bg-(--story-line) sm:block lg:h-14"
                />
              )}
              <Icon className="h-10 w-12 shrink-0 text-(--story-gold) lg:h-12 lg:w-14" />
              <div>
                <p className="text-[clamp(1.15rem,1.67vw,1.5rem)] leading-tight text-(--story-ink)">
                  {title}
                </p>
                <span className={`${EYEBROW} mt-2 tracking-[0.34em]`}>{note}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          A FAMILY LEGACY
          The photograph ends where the words begin — at 74% across the
          page's container, whatever the width of the screen. --edge is the
          container's left edge: 2.5rem inside the screen until it caps at
          84rem, and centred after.

          The photograph is chosen in the admin and is usually a tight group,
          close to square, so a wide band cannot hold all of it. It is cut
          from the top: every face stays in and the hems go first.

          From lg it ends on a clean edge rather than fading into the words:
          a fade across a group photograph reads as a shadow on the people
          at that end of it.
          ══════════════════════════════════════════════════════════════════ */}
      <section
        id="family"
        aria-labelledby="family-heading"
        className="relative isolate overflow-hidden [--edge:max(2.5rem,calc(50vw_-_39.5rem))]"
      >
        <div className="relative flex flex-col lg:min-h-[clamp(22rem,34vw,32rem)] lg:flex-row lg:items-center">
          <div className="relative aspect-[4/3] w-full sm:aspect-[3/2] lg:absolute lg:inset-y-0 lg:left-0 lg:aspect-auto lg:w-[calc(var(--edge)_+_0.74*(100vw_-_2*var(--edge)))]">
            <Image
              src={familyPhoto}
              alt={familyAlt}
              fill
              sizes="(min-width: 1024px) 74vw, 100vw"
              className="object-cover object-[50%_6%]"
            />
            <div
              aria-hidden="true"
              className={`absolute inset-0 ${FADE_DOWN} lg:hidden`}
            />
          </div>

          <div className="mx-auto w-full max-w-[84rem] px-4 pb-14 sm:px-8 lg:px-10 lg:py-14">
            <div className="lg:ml-[74%] lg:pl-10">
              <span className={EYEBROW}>A family legacy</span>
              <h2
                id="family-heading"
                className={`${SERIF} ${SECTION_TITLE} mt-4 lg:mt-5`}
              >
                Bound by
                <br />
                More Than Gold
              </h2>
              <span
                aria-hidden="true"
                className="mt-5 block h-px w-9 bg-(--story-gold)/70 lg:mt-6"
              />
              <p className={`${BODY} mt-5 line-clamp-2 lg:mt-6`}>
                Jewellery that carries
                <br />
                our story, your tomorrow.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          THE FOUNDERS
          From the dashboard's founders table, in its sort_order.
          ══════════════════════════════════════════════════════════════════ */}
      {founders?.length > 0 && (
        <section
          id="founders"
          aria-labelledby="founders-heading"
          className="border-t border-(--story-line)/60 py-14 sm:py-16 lg:py-[clamp(2.75rem,3.6vw,3.75rem)]"
        >
          <div className="mx-auto max-w-[84rem] px-4 sm:px-8 lg:px-10">
            <div className="text-center">
              <span className={EYEBROW}>The founders</span>
              <h2
                id="founders-heading"
                className={`${SERIF} ${SECTION_TITLE} mt-3.5`}
              >
                The People Behind the House
              </h2>
              <p className={`${BODY} mx-auto mt-2 line-clamp-2 max-w-[72ch]`}>
                Commerce, brand, operations and design — each held by the
                people who run the house.
              </p>
            </div>

            <ul className="mx-auto mt-8 grid max-w-sm gap-5 sm:mt-10 sm:max-w-none sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              {founders.map((person) => (
                <li
                  key={person.name}
                  className="flex flex-col border border-(--story-line)/80 bg-(--story-sheet) px-5 pb-7 pt-4 text-center shadow-[0_14px_32px_-22px_rgba(58,41,28,0.35)]"
                >
                  <FounderPortrait person={person} />
                  {person.rank && (
                    <span className={`${EYEBROW} mt-5 tracking-[0.3em]`}>
                      {person.rank}
                    </span>
                  )}
                  <h3
                    className={`${SERIF} mt-3 text-[clamp(1.1rem,1.4vw,1.3rem)] leading-snug`}
                  >
                    {person.name}
                  </h3>
                  {person.role && (
                    <span className="font-futura mt-1.5 block text-[clamp(0.78rem,0.9vw,0.86rem)] leading-snug text-(--story-bronze)">
                      {person.role}
                    </span>
                  )}
                  {person.body && (
                    <>
                      <span
                        aria-hidden="true"
                        className="mx-auto mt-4 block h-px w-8 bg-(--story-gold)/50"
                      />
                      <p className="mt-4 line-clamp-2 text-[clamp(0.86rem,1vw,0.95rem)] leading-[1.6]">
                        {person.body}
                      </p>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          OUR CRAFTSMANSHIP
          ══════════════════════════════════════════════════════════════════ */}
      <section
        id="craftsmanship"
        aria-labelledby="craft-heading"
        className="relative isolate overflow-hidden"
      >
        <div className="relative flex flex-col lg:min-h-[clamp(15rem,18.5vw,18rem)] lg:flex-row lg:items-center">
          <div className="relative aspect-[16/9] w-full lg:absolute lg:inset-y-0 lg:left-0 lg:aspect-auto lg:w-[46%]">
            <Image
              src="/our-story/craftsman-hands.jpg"
              alt="A karigar's hands setting stones into a gold necklace at his bench"
              fill
              sizes="(min-width: 1024px) 46vw, 100vw"
              className="object-cover object-[50%_75%]"
            />
            <div
              aria-hidden="true"
              className={`absolute inset-0 ${FADE_DOWN} lg:bg-[linear-gradient(to_left,var(--story-ground)_0%,color-mix(in_srgb,var(--story-ground)_72%,transparent)_10%,transparent_32%)]`}
            />
          </div>

          <div className="mx-auto w-full max-w-[84rem] px-4 pb-14 sm:px-8 lg:px-10 lg:py-10">
            <div className="text-center lg:ml-[45%]">
              <span className={EYEBROW}>Our craftsmanship</span>
              <h2
                id="craft-heading"
                className={`${SERIF} ${SECTION_TITLE} mt-3.5`}
              >
                Timeless by Design
              </h2>

              <ul className="mx-auto mt-6 grid max-w-[34rem] grid-cols-3 lg:mt-7">
                {CRAFT.map(({ Icon, label }, i) => (
                  <li
                    key={label[1]}
                    className="relative flex flex-col items-center gap-3 px-2"
                  >
                    {i > 0 && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-1 left-0 w-px bg-(--story-line)"
                      />
                    )}
                    <Icon className="h-9 w-11 text-(--story-gold) lg:h-10 lg:w-12" />
                    <p className="text-[clamp(0.88rem,1.25vw,1.15rem)] leading-snug text-(--story-ink)">
                      {label[0]}
                      <br />
                      {label[1]}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          BEGIN YOUR JOURNEY
          ══════════════════════════════════════════════════════════════════ */}
      <section
        aria-labelledby="consult-heading"
        className="relative isolate overflow-hidden border-t border-(--story-line)/70 bg-(--story-band) py-12 sm:py-14 lg:py-[clamp(2.25rem,3vw,3rem)]"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <BandScene className="left-0" />
          <BandScene className="right-0 -scale-x-100" />
        </div>

        <div className="mx-auto max-w-[40rem] px-4 text-center">
          <span className={EYEBROW}>Begin your journey</span>
          <h2
            id="consult-heading"
            className={`${SERIF} mt-3.5 text-[clamp(1.45rem,2.15vw,1.95rem)] leading-tight`}
          >
            A Personal Consultation Awaits
          </h2>
          <p className={`${BODY} mt-2 line-clamp-2`}>
            Discover creations that are as unique as your story.
          </p>
          <Link href="/private-viewing" className={`${BUTTON} mt-6`}>
            Book a consultation
            <ArrowIcon className={BUTTON_ARROW} />
          </Link>
        </div>
      </section>
    </main>
  );
}
