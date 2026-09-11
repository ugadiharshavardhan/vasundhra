import Image from "next/image";
import Link from "next/link";
import { Ghost, Grain, Ground, TONE } from "@/components/Folio";
import { getFounders } from "@/lib/founders";
import { canOptimize } from "@/lib/imageUrl";
import { getSiteSettings } from "@/lib/siteSettings";
import { ArrowIcon, DiamondIcon, LotusIcon, RosetteIcon } from "./StoryOrnaments";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Our Story",
  description:
    "Rooted in heritage, crafted for generations: the family, the founders and the craftsmanship behind Vasundhara Diamond Roof.",
};

/* Our Story, set on the home page's folio (components/Folio.jsx): one sheet
   of parchment that deepens and lightens section by section, the tones
   washing into each other across every join, faint scraps of the
   miniatures at the edges, and the paper's grain over all of it.

   Type and colour are the home page's too: titles in Futura Medium in the
   house earth, running text in Baskerville in the soft ink, the small
   tracked capitals as .stamp, and the outlined earth button. */
const HEADING = "font-display text-earth";

/* The small tracked capitals over each heading. A <span>, never a <p>:
   globals.css sets every paragraph in Baskerville with an !important. */
const EYEBROW = "stamp block text-faint";

const SECTION_TITLE = "text-[clamp(1.6rem,2.65vw,2.4rem)] leading-[1.18]";
const BODY = "font-description text-soft text-[clamp(0.92rem,1.18vw,1.06rem)] leading-[1.65]";

const BUTTON =
  "script group inline-flex items-center gap-2.5 border border-earth/55 px-5 py-2.5 text-xs text-earth transition-colors duration-300 hover:border-earth hover:bg-earth hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-earth sm:px-7 sm:py-3 sm:text-sm";

const BUTTON_ARROW =
  "h-2.5 w-[1.1rem] transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0";

/* The two tones a photograph fades into: the hero's and the family's. A
   photograph that runs to the edge of the screen fades into its section's
   parchment on the side that meets the words; below lg it stacks above
   them, so it fades downward there instead. */
const HERO_TONE = TONE.collections;
const FAMILY_TONE = TONE.heritage;

const PILLARS = [
  { Icon: LotusIcon, title: "Generations", note: "Of trust" },
  { Icon: DiamondIcon, title: "Timeless Designs", note: "For every era" },
  { Icon: RosetteIcon, title: "A Heritage", note: "That endures" },
];

/* A founder's portrait in the page's arch, when the dashboard has one.
   Without a photograph the card is type alone. */
function FounderPortrait({ person }) {
  return (
    <div className="relative mx-auto mb-5 aspect-[4/5] w-[40%] max-w-[9.5rem] overflow-hidden rounded-t-full bg-tan sm:w-[52%]">
      <Image
        src={person.image}
        alt={person.alt || person.name}
        fill
        sizes="10rem"
        className="object-cover object-top"
        unoptimized={!canOptimize(person.image)}
      />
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
    "The Kasaraneni family, founders of Vasundhara Diamond Roof";

  return (
    /* The header is transparent at the top of this page, so the page is
       drawn up underneath it: the parchment runs to the top of the screen
       and the hero takes the header's height back as padding. */
    <main className="folio -mt-[var(--header-h)] bg-[#f3e5ce] text-soft">
      {/* ══════════════════════════════════════════════════════════════════
          THE HERO
          ══════════════════════════════════════════════════════════════════ */}
      <section
        aria-labelledby="story-heading"
        className="relative overflow-x-clip pt-[var(--header-h)]"
      >
        <Ground tone={HERO_TONE} />
        {/* a spray of the lake's flowers low at the edge, running on into
            the pillars */}
        <Ghost
          name="flowers-left"
          opacity={0.24}
          className="-bottom-14 -left-10 hidden w-[20rem] md:block lg:w-[24rem]"
        />

        <div className="relative flex flex-col border-t border-gold/25 lg:min-h-[clamp(24rem,32vw,34rem)] lg:flex-row lg:items-center">
          {/* The lady of the house with her veena, the same photograph as the
              House on the home page (chosen in the admin as veena_photo). It
              is a landscape, centred on her, so it covers the panel with her
              face kept in the upper third. */}
          <div className="relative aspect-[5/4] w-full overflow-hidden sm:aspect-[16/9] lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[53%]">
            <Image
              src={settings?.veena_photo || "/photos/Vasundhara1544 1 1.jpg"}
              alt={settings?.veena_photo_alt || "A lady of the house seated with her veena, in Vasundhara heirloom jewellery"}
              fill
              preload
              sizes="(min-width: 1024px) 53vw, 100vw"
              className="object-cover object-[52%_28%]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 lg:hidden"
              style={{ background: `linear-gradient(to top, ${HERO_TONE}, transparent 32%)` }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 hidden lg:block"
              style={{
                background: `linear-gradient(to right, ${HERO_TONE} 0%, color-mix(in srgb, ${HERO_TONE} 72%, transparent) 12%, transparent 36%)`,
              }}
            />
          </div>

          {/* Below lg the words dissolve into the column (display:
              contents) so a phone reads the title, then the photograph,
              then the rest; from lg they are the side column again. */}
          <div className="contents lg:mx-auto lg:block lg:w-full lg:max-w-[84rem] lg:px-10 lg:py-12">
            <div className="contents lg:ml-[9%] lg:block lg:max-w-[28rem]">
              <div className="order-first px-4 pb-6 pt-8 sm:px-8 lg:order-none lg:p-0">
                <span className={EYEBROW}>A legacy in gold</span>
                <h1
                  id="story-heading"
                  className={`${HEADING} mt-4 text-[clamp(2.5rem,5vw,4.5rem)] leading-[1.02] lg:mt-5`}
                >
                  Our Story
                </h1>
              </div>

              <div className="px-4 pb-14 pt-2 sm:px-8 lg:p-0">
                {/* Three lines, as the design sets it: the one lede on the
                    site allowed a third. The measure is in em so the lines
                    break in the same places at every size: after
                    "generations." and after "beauty". */}
                <p className="mt-4 line-clamp-3 max-w-[19em] font-description text-[clamp(0.95rem,1.25vw,1.125rem)] leading-[1.6] text-soft lg:mt-5">
                  Rooted in heritage, crafted for generations. Vasundhara is a
                  celebration of timeless beauty and enduring values.
                </p>

                <div className="mt-7 lg:mt-8">
                  <a href="#family" className={BUTTON}>
                    Our heritage
                    <ArrowIcon className={BUTTON_ARROW} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          THE THREE PILLARS
          No block of its own: it stands on the wash from the hero's ivory
          to a deeper champagne, set off by gold hairlines, as the home
          page's pillars are.
          ══════════════════════════════════════════════════════════════════ */}
      <section id="pillars" aria-label="What the house stands for" className="relative">
        <Ground tone={TONE.experience} />
        <ul className="mx-auto grid max-w-[84rem] grid-cols-1 px-4 sm:grid-cols-3 sm:px-8 lg:px-10">
          {PILLARS.map(({ Icon, title, note }, i) => (
            <li
              key={title}
              className={`relative mx-auto flex w-full max-w-[17rem] items-center gap-5 py-5 sm:max-w-none sm:flex-col sm:justify-center sm:gap-3 sm:py-8 sm:text-center lg:flex-row lg:gap-6 lg:py-[clamp(1.75rem,2.9vw,2.6rem)] lg:text-left ${
                i > 0 ? "border-t border-gold/30 sm:border-t-0" : ""
              }`}
            >
              {i > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1/2 hidden h-12 w-px -translate-y-1/2 bg-gold/35 sm:block lg:h-14"
                />
              )}
              <Icon className="h-10 w-12 shrink-0 text-earth/75 lg:h-12 lg:w-14" />
              <div>
                <h3 className="font-display text-[clamp(1.15rem,1.67vw,1.5rem)] leading-tight text-earth">
                  {title}
                </h3>
                <span className={`${EYEBROW} mt-2`}>{note}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          A FAMILY LEGACY
          The photograph ends where the words begin: at 74% across the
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
        className="relative overflow-x-clip [--edge:max(2.5rem,calc(50vw_-_39.5rem))]"
      >
        <Ground tone={FAMILY_TONE} />
        {/* a spray of the lake's flowers carried down into the founders */}
        <Ghost
          name="flowers-right"
          opacity={0.26}
          className="-bottom-20 right-[3%] hidden w-[18rem] lg:block xl:w-[22rem]"
        />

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
              className="absolute inset-0 lg:hidden"
              style={{ background: `linear-gradient(to top, ${FAMILY_TONE}, transparent 32%)` }}
            />
          </div>

          {/* title, photograph, words on a phone, as in the hero */}
          <div className="contents lg:mx-auto lg:block lg:w-full lg:max-w-[84rem] lg:px-10 lg:py-14">
            <div className="contents lg:ml-[74%] lg:block lg:pl-10">
              <div className="order-first px-4 pb-6 pt-12 sm:px-8 lg:order-none lg:p-0">
                <span className={EYEBROW}>A family legacy</span>
                <h2
                  id="family-heading"
                  className={`${HEADING} ${SECTION_TITLE} mt-4 lg:mt-5`}
                >
                  Bound by
                  <br />
                  More Than Gold
                </h2>
              </div>

              <div className="px-4 pb-14 sm:px-8 lg:p-0">
                <span
                  aria-hidden="true"
                  className="mt-5 block h-px w-9 bg-gold/70 lg:mt-6"
                />
                <p className={`${BODY} mt-5 line-clamp-2 lg:mt-6`}>
                  Jewellery that carries
                  <br />
                  our story, your tomorrow.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          THE FOUNDERS
          From the dashboard's founders table, in its sort_order, on the
          deeper sandstone the home page's milestones stand on, with a fort
          and a chhatri faint in the margins. The cards are the folio's
          ivory sheets, three to a row from lg.
          ══════════════════════════════════════════════════════════════════ */}
      {founders?.length > 0 && (
        <section
          id="founders"
          aria-labelledby="founders-heading"
          className="relative overflow-x-clip py-14 sm:py-16 lg:py-[clamp(2.75rem,3.6vw,3.75rem)]"
        >
          <Ground tone={TONE.milestones} />
          <Ghost
            name="chhatri"
            opacity={0.22}
            className="right-0 top-8 hidden w-[8rem] md:block lg:w-[10rem]"
            sizes="10rem"
          />
          <Ghost
            name="fort"
            opacity={0.18}
            className="bottom-6 left-0 hidden w-[22rem] md:block lg:w-[28rem]"
            sizes="28rem"
          />

          <div className="mx-auto max-w-[84rem] px-4 sm:px-8 lg:px-10">
            <div className="text-center">
              <span className={EYEBROW}>The founders</span>
              <h2
                id="founders-heading"
                className={`${HEADING} ${SECTION_TITLE} mt-3.5`}
              >
                The People Behind the House
              </h2>
              <p className={`${BODY} mx-auto mt-2 line-clamp-2 max-w-[72ch]`}>
                Commerce, brand, operations and design, each held by the
                people who run the house.
              </p>
            </div>

            <ul className="mx-auto mt-8 grid max-w-sm gap-5 sm:mt-10 sm:max-w-none sm:grid-cols-2 lg:max-w-[64rem] lg:grid-cols-3 lg:gap-6">
              {founders.map((person) => (
                <li
                  key={person.name}
                  className="folio-card relative overflow-hidden flex flex-col px-5 pb-7 pt-7 text-center border border-gold/35 shadow-md bg-cover bg-center transition-all hover:border-earth/60 hover:shadow-lg"
                  style={{
                    backgroundImage: "url('/miniatures/founders.jpg')",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }}
                >
                  {/* Parchment wash so the miniature art shows through while keeping the founder details easily readable */}
                  <div className="absolute inset-0 bg-[#fdfbf6]/82 backdrop-blur-[1px] pointer-events-none" />
                  <div className="relative z-10 flex flex-col flex-1">
                    {person.image && <FounderPortrait person={person} />}
                    {person.rank && <span className={EYEBROW}>{person.rank}</span>}
                    <h3
                      className={`${HEADING} mt-3 text-[clamp(1.1rem,1.4vw,1.3rem)] leading-snug`}
                    >
                      {person.name}
                    </h3>
                    {person.role && (
                      <span className="font-display mt-1.5 block text-[clamp(0.78rem,0.9vw,0.86rem)] leading-snug text-soft">
                        {person.role}
                      </span>
                    )}
                    {person.body && (
                      <>
                        <span
                          aria-hidden="true"
                          className="mx-auto mt-4 block h-px w-8 bg-gold/50"
                        />
                        <p className="mt-4 line-clamp-2 font-description text-[clamp(0.86rem,1vw,0.95rem)] leading-[1.6] text-soft">
                          {person.body}
                        </p>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          BEGIN YOUR JOURNEY
          The last chapter deepens into the footer's parchment, as the home
          page's store does, with the lotuses at either edge.
          ══════════════════════════════════════════════════════════════════ */}
      <section
        aria-labelledby="consult-heading"
        className="relative overflow-x-clip py-12 sm:py-14 lg:py-[clamp(2.25rem,3vw,3rem)]"
      >
        <Ground tone={TONE.store} last />
        <Ghost
          name="lotuses"
          opacity={0.28}
          className="bottom-0 left-[2%] w-[6.5rem] sm:w-[9rem] lg:w-[11rem]"
          sizes="11rem"
        />
        <Ghost
          name="lotuses"
          opacity={0.28}
          flip
          className="bottom-0 right-[2%] w-[6.5rem] sm:w-[9rem] lg:w-[11rem]"
          sizes="11rem"
        />

        <div className="mx-auto max-w-[40rem] px-4 text-center">
          <span className={EYEBROW}>Begin your journey</span>
          <h2
            id="consult-heading"
            className={`${HEADING} mt-3.5 text-[clamp(1.45rem,2.15vw,1.95rem)] leading-tight`}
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

      <Grain />
    </main>
  );
}
