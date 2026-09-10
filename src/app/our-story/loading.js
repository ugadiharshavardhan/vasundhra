import {
  SkeletonBox,
  SkeletonLine,
  SkeletonScreen,
} from "@/components/Skeleton";
import { STORY_PALETTE } from "./palette";

/* Our story: the hero with its photograph running off the right, the strip
   of three pillars, then the family band with the photograph on the left.
   Drawn up under the header on the page's own ivory, as the page is. */
export default function Loading() {
  return (
    <SkeletonScreen label="Loading our story">
      <main
        style={STORY_PALETTE}
        className="-mt-[var(--header-h)] min-h-screen bg-(--story-ground)"
      >
        {/* the hero */}
        <section className="pt-[var(--header-h)]">
          <div className="relative flex flex-col border-t border-hairline/60 lg:min-h-[clamp(24rem,32vw,34rem)] lg:flex-row lg:items-center">
            <SkeletonBox className="aspect-[5/4] w-full sm:aspect-[16/9] lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[53%]" />
            <div className="mx-auto w-full max-w-[84rem] px-4 pb-14 pt-8 sm:px-8 lg:px-10 lg:py-12">
              <div className="lg:ml-[9%]">
                <SkeletonLine className="h-2.5 w-32" />
                <SkeletonLine className="mt-5 h-10 w-56 sm:h-12 lg:h-16 lg:w-80" />
                <div className="mt-5 max-w-[19rem] space-y-2.5">
                  <SkeletonLine className="h-3.5 w-full" />
                  <SkeletonLine className="h-3.5 w-full" />
                  <SkeletonLine className="h-3.5 w-[46%]" />
                </div>
                <SkeletonBox className="mt-8 h-11 w-44" />
              </div>
            </div>
          </div>
        </section>

        {/* the three pillars */}
        <section className="border-y border-hairline/60">
          <ul className="mx-auto grid max-w-[84rem] grid-cols-1 px-4 sm:grid-cols-3 sm:px-8 lg:px-10">
            {Array.from({ length: 3 }, (_, i) => (
              <li
                key={i}
                className="flex items-center justify-center gap-5 py-6 lg:py-10"
              >
                <SkeletonBox className="h-10 w-12 shrink-0" />
                <div>
                  <SkeletonLine className="h-4 w-32" />
                  <SkeletonLine className="mt-2.5 h-2.5 w-20" />
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* the family */}
        <section>
          <div className="relative flex flex-col lg:min-h-[clamp(22rem,34vw,32rem)] lg:flex-row lg:items-center">
            <SkeletonBox className="aspect-[4/3] w-full sm:aspect-[3/2] lg:absolute lg:inset-y-0 lg:left-0 lg:aspect-auto lg:w-[72%]" />
            <div className="mx-auto w-full max-w-[84rem] px-4 pb-14 pt-8 sm:px-8 lg:px-10 lg:py-14">
              <div className="lg:ml-[74%] lg:pl-4">
                <SkeletonLine className="h-2.5 w-28" />
                <SkeletonLine className="mt-5 h-7 w-32 sm:h-8" />
                <SkeletonLine className="mt-2.5 h-7 w-48 sm:h-8" />
                <div className="mt-8 space-y-2.5">
                  <SkeletonLine className="h-3 w-40" />
                  <SkeletonLine className="h-3 w-44" />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </SkeletonScreen>
  );
}
