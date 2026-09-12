import { ARCH } from "@/components/CollectionArches";
import {
  SkeletonBox,
  SkeletonLine,
  SkeletonPlate,
  SkeletonScreen,
} from "@/components/Skeleton";

/* The home page, down as far as anyone sees before the real thing lands.

   Only the first two screens are drawn. A fallback that mirrored all seven
   sections would be a second home page to keep in step with the first, and
   nobody is looking below the arcade in the moment it is on screen. */
export default function Loading() {
  return (
    <SkeletonScreen label="Loading the home page" pulse={false}>
      <main className="relative bg-paper">
        {/* The hero is the house drawn full height with its words at one
            side, and it pulls itself up under the fixed header — so the
            fallback has to do the same, or the page jumps by the header's
            height when it swaps. The drawing is not stood in for: paper
            with nothing on it is closer to it than a grey block would be. */}
        <section className="relative -mt-[var(--header-h)] flex min-h-svh items-center overflow-hidden pt-[var(--header-h)]">
          <div className="mx-auto w-full max-w-[92rem] animate-pulse px-5 pb-[34vh] pt-12 motion-reduce:animate-none sm:px-10 sm:pb-[26vh] sm:pt-16 lg:px-14 lg:py-20 xl:px-20">
            <div className="max-w-[19rem] sm:max-w-[26rem] lg:max-w-[31rem]">
              <SkeletonLine className="h-2.5 w-44" />
              <SkeletonLine className="mt-6 h-8 w-[min(26rem,94%)] sm:h-11 lg:h-14" />
              <SkeletonLine className="mt-3 h-8 w-[min(16rem,62%)] sm:h-11 lg:h-14" />
              <SkeletonBox className="mt-9 h-[2.9rem] w-48 border border-earth/30 sm:h-[3.4rem]" />
            </div>
          </div>
        </section>

        {/* The arcade, on the miniature's own parchment. The niches use the
            real arch, not a rounded rectangle standing in for one: the
            silhouette is most of what the section looks like. */}
        <section className="relative animate-pulse overflow-hidden border-t border-hairline bg-tan py-14 motion-reduce:animate-none sm:py-18 lg:py-4">
          <div className="relative mx-auto max-w-[86rem] px-4 sm:px-8 lg:px-10">
            <div className="mx-auto max-w-2xl text-center">
              <SkeletonLine className="mx-auto h-2.5 w-32" />
              <SkeletonLine className="mx-auto mt-3 h-8 w-[min(24rem,80%)] sm:h-10 lg:h-12" />
            </div>

            <ul className="mt-9 flex flex-wrap justify-center gap-x-4 gap-y-8 sm:mt-12 sm:gap-x-6 lg:mx-auto lg:mt-5 lg:w-[70vw] lg:max-w-[72rem] lg:flex-nowrap lg:gap-x-6">
              {Array.from({ length: 4 }, (_, i) => (
                <li
                  key={i}
                  className="w-[calc((100%-1rem)/2)] sm:w-[calc((100%-4.5rem)/4)] lg:w-auto lg:flex-1"
                >
                  <div className="relative aspect-[37/40] w-full">
                    <div
                      className="absolute inset-[5px] bg-paper/70"
                      style={{ clipPath: "url(#vdr-arch-loading)" }}
                    />
                    <svg
                      viewBox="0 0 1 1"
                      preserveAspectRatio="none"
                      className="absolute inset-0 h-full w-full overflow-visible text-earth/30"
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
                  <SkeletonLine className="mx-auto mt-3 h-3.5 w-24" />
                </li>
              ))}
            </ul>

            <div className="mt-8 flex justify-center sm:mt-9 lg:mt-4">
              <SkeletonBox className="h-[3.1rem] w-40 border border-earth/30" />
            </div>
          </div>

          <svg className="absolute h-0 w-0 overflow-hidden">
            <defs>
              <clipPath id="vdr-arch-loading" clipPathUnits="objectBoundingBox">
                <path d={ARCH} />
              </clipPath>
            </defs>
          </svg>
        </section>

        {/* The House: a run of prose beside a photograph. */}
        <section className="animate-pulse bg-paper py-14 motion-reduce:animate-none sm:py-20 lg:py-28">
          <div className="mx-auto grid max-w-[84rem] gap-10 px-4 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:px-10">
            <div>
              <SkeletonLine className="h-2.5 w-28" />
              <SkeletonLine className="mt-4 h-8 w-[min(22rem,78%)] sm:h-10" />
              <div className="mt-6 max-w-[58ch] space-y-3">
                {Array.from({ length: 5 }, (_, i) => (
                  <SkeletonLine
                    key={i}
                    className={`h-3 ${i === 4 ? "w-[52%]" : "w-full"}`}
                  />
                ))}
              </div>
              <SkeletonLine className="mt-8 h-3.5 w-32" />
            </div>
            <SkeletonPlate ratio="aspect-[4/5]" />
          </div>
        </section>
      </main>
    </SkeletonScreen>
  );
}
