import { DirectionsLink } from "./DirectionsLink";
import { GoldRule, Ground, Motif, TONE } from "./Folio";
import { getBranches } from "@/lib/branches";
import { StoresCarousel } from "./StoresCarousel";

/* The salons on the home page, backed by Supabase with static fallback.

   The last chapter of the folio: a deeper champagne that runs on down into
   the footer, a painting at each margin, and a small gold rule at its foot. No photographs here, only the details of
   each salon, side by side (the photographs live on /experience). */
export async function Stores() {
  const branches = await getBranches();

  return (
    <section
      id="our-store"
      aria-labelledby="our-store-heading"
      className="relative overflow-x-clip"
    >
      <Ground tone={TONE.store} last />
      {/* A spray of lotus down the left side, drained to a pale grey
          drawing, rising from the foot of the section. */}
      <Motif
        name="lotus-ledge"
        sketch
        opacity={0.5}
        sizes="22rem"
        className="bottom-0 left-0 hidden w-[15rem] md:block xl:w-[21rem]"
      />
      <Motif
        name="lake-city"
        opacity={0.45}
        sizes="20rem"
        className="-bottom-2 right-0 hidden w-[13rem] md:block xl:w-[17rem]"
      />
      <Motif
        name="bough-dome"
        flip
        opacity={0.45}
        sizes="12rem"
        className="-top-4 right-0 hidden w-[8rem] lg:block xl:w-[11rem]"
      />

      <div className="relative mx-auto max-w-[84rem] px-5 py-14 sm:px-10 sm:py-16 lg:px-14 lg:py-20 xl:px-20">
        <h2
          id="our-store-heading"
          className="text-center text-3xl leading-tight tracking-[0.02em] text-earth sm:text-4xl lg:text-[2.6rem]"
        >
          Our Stores
        </h2>

        {/* ── Mobile View: Auto-moving Carousel (1 store at a time) ── */}
        <div className="mt-7 block md:hidden">
          <StoresCarousel branches={branches} />
        </div>

        {/* ── Desktop View: 3 Stores Side-by-Side ── */}
        <ul className="mx-auto mt-9 hidden max-w-[72rem] gap-x-10 gap-y-10 sm:mt-11 md:grid md:grid-cols-3">
          {branches.map((branch) => {
            const hours = Array.isArray(branch.hours)
              ? branch.hours
              : typeof branch.hours === "string"
              ? branch.hours.split("\n")
              : [];
            const address =
              typeof branch.address === "string" && branch.address
                ? branch.address
                : branch.lines.join(", ");
            return (
              <li key={branch.id} className="flex flex-col items-center text-center">
                <h3 className="font-title text-[1.5rem] font-medium uppercase leading-tight tracking-[0.14em] text-earth sm:text-[1.75rem]">
                  {branch.city}
                </h3>
                <address className="mt-5 max-w-[32ch] text-[0.9rem] not-italic leading-[1.6] text-soft sm:text-[0.95rem]">
                  {Array.isArray(branch.lines) && branch.lines.length > 0 ? (
                    branch.lines.map((l, idx) => (
                      <span key={idx} className="block">
                        {l}
                      </span>
                    ))
                  ) : (
                    address
                  )}
                </address>
                {hours.length > 0 && (
                  <div className="mt-3 space-y-0.5 text-[0.9rem] leading-[1.55] text-soft sm:text-[0.95rem]">
                    {hours.map((line, i) => (
                      <p key={i} className="m-0">
                        {line}
                      </p>
                    ))}
                  </div>
                )}
                {branch.phone && (
                  <p className="mt-3 font-mono text-[0.82rem] sm:text-[0.88rem] text-earth font-medium tracking-wide">
                    {branch.phone}
                  </p>
                )}
                <DirectionsLink
                  branch={branch}
                  className="mt-5 inline-block cursor-pointer border-b border-earth pb-0.5 text-xs font-medium uppercase tracking-[0.18em] text-earth transition-colors hover:border-bark hover:text-bark sm:text-[0.82rem]"
                >
                  DIRECTIONS
                </DirectionsLink>
              </li>
            );
          })}
        </ul>

        <GoldRule className="folio-art bottom-6 left-1/2 hidden h-2 w-40 -translate-x-1/2 opacity-70 lg:block" />
      </div>
    </section>
  );
}
