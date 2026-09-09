import {
  SkeletonBox,
  SkeletonLine,
  SkeletonScreen,
} from "@/components/Skeleton";

/* Private viewing: a section-size heading rather than a display one, the
   facet rule under it, then the request form on eight columns with the
   salon notes beside it on four. */
export default function Loading() {
  return (
    <SkeletonScreen label="Loading the private viewing request">
      <main className="bg-paper pb-16 pt-12 sm:pt-16 lg:pb-28 lg:pt-24">
        <section className="mx-auto max-w-[78rem] px-4 sm:px-8 lg:px-10">
          <div className="max-w-[46rem]">
            <SkeletonLine className="h-7 w-[min(26rem,86%)] sm:h-9 lg:h-11" />
            <div className="mt-6 max-w-[54ch] space-y-3">
              <SkeletonLine className="h-3.5 w-full" />
              <SkeletonLine className="h-3.5 w-[70%]" />
            </div>
          </div>
          <SkeletonBox className="mt-8 h-px w-[min(20rem,80%)] sm:mt-10" />
        </section>

        <section className="mx-auto mt-8 max-w-[78rem] px-4 sm:mt-12 sm:px-8 lg:mt-16 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-8">
              {/* name / contact pairs, then the three-up date, time and salon */}
              <div className="space-y-6">
                {Array.from({ length: 2 }, (_, i) => (
                  <div key={i} className="grid gap-4 sm:grid-cols-2">
                    {Array.from({ length: 2 }, (_, j) => (
                      <div key={j}>
                        <SkeletonLine className="h-2.5 w-24" />
                        <SkeletonBox className="mt-2.5 h-12 w-full border border-hairline" />
                      </div>
                    ))}
                  </div>
                ))}

                <div className="grid gap-3 sm:grid-cols-3">
                  {Array.from({ length: 3 }, (_, i) => (
                    <div key={i}>
                      <SkeletonLine className="h-2.5 w-20" />
                      <SkeletonBox className="mt-2.5 h-12 w-full border border-hairline" />
                    </div>
                  ))}
                </div>

                <div>
                  <SkeletonLine className="h-2.5 w-28" />
                  <SkeletonBox className="mt-2.5 h-28 w-full border border-hairline" />
                </div>

                <SkeletonBox className="h-12 w-48 border border-earth/40" />
              </div>
            </div>

            <div className="space-y-8 lg:col-span-4">
              {Array.from({ length: 2 }, (_, i) => (
                <div key={i} className="border-t border-hairline pt-6">
                  <SkeletonLine className="h-4 w-36" />
                  <div className="mt-3 space-y-2.5">
                    <SkeletonLine className="h-3 w-full" />
                    <SkeletonLine className="h-3 w-[66%]" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </SkeletonScreen>
  );
}
