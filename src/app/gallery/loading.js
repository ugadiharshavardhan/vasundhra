import {
  SkeletonLine,
  SkeletonPlate,
  SkeletonScreen,
} from "@/components/Skeleton";

/* The salon archive: a heading, the filter row on its two rules, and the
   grid — one column on a phone, two at sm, three from lg, at 4:5. Nine
   plates is roughly a screenful at desktop and the grid grows from there. */
export default function Loading() {
  return (
    <SkeletonScreen label="Loading the salon archive">
      <main>
        <section className="bg-paper">
          <div className="mx-auto max-w-[84rem] px-4 py-12 sm:px-8 sm:py-16 md:py-20 lg:px-10 lg:py-28">
            <div className="max-w-[46rem]">
              <SkeletonLine className="h-9 w-[min(24rem,80%)] sm:h-12 lg:h-16" />
              <div className="mt-4 max-w-[56ch] space-y-3 sm:mt-6">
                <SkeletonLine className="h-3 w-full" />
                <SkeletonLine className="h-3 w-[62%]" />
              </div>
            </div>

            {/* the category filters, between their two hairlines */}
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2.5 border-y border-hairline py-3.5 sm:mt-12 sm:gap-x-7 sm:gap-y-3 sm:py-4">
              {["w-10", "w-24", "w-20", "w-28", "w-16", "w-24"].map((w, i) => (
                <div key={i} className="flex items-baseline gap-2">
                  <SkeletonLine className={`h-3 ${w}`} />
                  <SkeletonLine className="h-2.5 w-5" />
                </div>
              ))}
            </div>

            <ul className="mt-8 grid grid-cols-1 gap-x-6 gap-y-8 sm:mt-14 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
              {Array.from({ length: 9 }, (_, i) => (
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
