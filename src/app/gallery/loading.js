import {
  SkeletonBox,
  SkeletonLine,
  SkeletonPlate,
  SkeletonScreen,
} from "@/components/Skeleton";

/* The salon archive: the title in the page's left margin with the drifting
   wall beside it (under it on a phone), then the grid's heading, the
   filter row on its two rules, and the grid — one column on a phone, two
   at sm, three from lg, at 4:5. The wall is held as a few columns of
   portrait tiles, so the page does not jump when it arrives. */
export default function Loading() {
  return (
    <SkeletonScreen label="Loading the salon archive">
      <main>
        <section className="bg-paper">
          <div className="relative overflow-hidden lg:grid lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-center lg:pl-[max(2.5rem,calc((100vw-84rem)/2+2.5rem))]">
            <div className="px-4 pt-12 sm:px-8 sm:pt-16 md:pt-20 lg:px-0 lg:py-24">
              <SkeletonLine className="h-2.5 w-28" />
              <SkeletonLine className="mt-4 h-9 w-[min(24rem,80%)] sm:h-12 lg:h-16" />
              <div className="mt-4 max-w-[40ch] space-y-3 sm:mt-6">
                <SkeletonLine className="h-3 w-full" />
                <SkeletonLine className="h-3 w-[62%]" />
              </div>
              <SkeletonLine className="mt-8 h-3 w-40" />
            </div>

            <div className="flex h-[24rem] items-center justify-center gap-4 overflow-hidden sm:h-[32rem] lg:h-[min(86vh,52rem)]">
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} className={`flex flex-none flex-col gap-4 ${i % 2 ? "translate-y-16" : ""}`}>
                  {Array.from({ length: 3 }, (_, j) => (
                    <SkeletonBox key={j} className="h-[164px] w-[124px] opacity-60 sm:h-[228px] sm:w-[172px]" />
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="mx-auto max-w-[84rem] px-4 pb-12 pt-6 sm:px-8 sm:pb-16 md:pb-20 lg:px-10 lg:pb-28 lg:pt-10">
            <SkeletonLine className="h-5 w-52" />

            {/* the category filters, between their two hairlines */}
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2.5 border-y border-hairline py-3.5 sm:mt-6 sm:gap-x-7 sm:gap-y-3 sm:py-4">
              {["w-10", "w-24", "w-20", "w-28", "w-16", "w-24"].map((w, i) => (
                <div key={i} className="flex items-baseline gap-2">
                  <SkeletonLine className={`h-3 ${w}`} />
                  <SkeletonLine className="h-2.5 w-5" />
                </div>
              ))}
            </div>

            <ul className="mt-8 grid grid-cols-1 gap-x-6 gap-y-8 sm:mt-14 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
              {Array.from({ length: 6 }, (_, i) => (
                <li key={i}>
                  <SkeletonPlate />
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </SkeletonScreen>
  );
}
