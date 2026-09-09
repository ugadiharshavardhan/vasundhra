import {
  SkeletonBox,
  SkeletonLine,
  SkeletonMasthead,
  SkeletonScreen,
} from "@/components/Skeleton";

/* News opens on a featured dispatch — a 12-column split with the
   photograph on seven and the text on five — and runs a shorter card list
   under it. News and Experience are the two pages set in 78rem rather
   than 84. */
export default function Loading() {
  return (
    <SkeletonScreen label="Loading the newsroom">
      <main>
        <SkeletonMasthead lede={2} width="max-w-[78rem]" className="pb-4" />

        <section className="bg-paper">
          <div className="mx-auto max-w-[78rem] px-4 pb-16 sm:px-8 lg:px-10 lg:pb-28">
            {/* the featured dispatch */}
            <div className="mb-12 overflow-hidden border border-hairline/90 bg-leaf lg:grid lg:grid-cols-12">
              <SkeletonBox className="min-h-[18rem] sm:min-h-[22rem] lg:col-span-7 lg:min-h-[28rem]" />
              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5 lg:p-10">
                <div>
                  <div className="flex items-center gap-2.5">
                    <SkeletonLine className="h-2.5 w-20" />
                    <SkeletonLine className="h-2.5 w-28" />
                  </div>
                  <SkeletonLine className="mt-4 h-6 w-[min(22rem,88%)] sm:h-7" />
                  <div className="mt-4 space-y-3">
                    {Array.from({ length: 3 }, (_, i) => (
                      <SkeletonLine
                        key={i}
                        className={`h-3 ${i === 2 ? "w-[56%]" : "w-full"}`}
                      />
                    ))}
                  </div>
                  <div className="mt-4 space-y-3 border-t border-hairline/60 pt-4">
                    <SkeletonLine className="h-3 w-full" />
                    <SkeletonLine className="h-3 w-[70%]" />
                  </div>
                </div>
              </div>
            </div>

            {/* the dispatches under it */}
            <ul className="grid gap-8 sm:grid-cols-2 lg:gap-10">
              {Array.from({ length: 2 }, (_, i) => (
                <li
                  key={i}
                  className="overflow-hidden border border-hairline/90 bg-leaf"
                >
                  <SkeletonBox className="min-h-[14rem] sm:min-h-[16rem]" />
                  <div className="p-6 sm:p-8">
                    <div className="flex items-center gap-2.5">
                      <SkeletonLine className="h-2.5 w-20" />
                      <SkeletonLine className="h-2.5 w-24" />
                    </div>
                    <SkeletonLine className="mt-4 h-5 w-[min(18rem,86%)]" />
                    <div className="mt-4 space-y-3">
                      <SkeletonLine className="h-3 w-full" />
                      <SkeletonLine className="h-3 w-[62%]" />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </SkeletonScreen>
  );
}
