import {
  SkeletonBox,
  SkeletonLine,
  SkeletonMasthead,
  SkeletonScreen,
} from "@/components/Skeleton";

/* Experience: the masthead with its rule-link and facet rule, the three
   offerings on their hairlines, and the branches panel under them. */
export default function Loading() {
  return (
    <SkeletonScreen label="Loading the experience page">
      <main>
        <SkeletonMasthead lede={2} width="max-w-[78rem]" className="pb-4" />

        <section className="bg-paper">
          <div className="mx-auto max-w-[78rem] px-4 sm:px-8 lg:px-10">
            <SkeletonLine className="h-3.5 w-52" />
            <SkeletonBox className="mt-10 h-px w-[min(22rem,80%)] sm:mt-14" />
          </div>
        </section>

        <section className="bg-paper">
          <div className="mx-auto max-w-[78rem] px-4 pb-16 sm:px-8 lg:px-10 lg:pb-32">
            <ol className="mt-10 grid gap-8 sm:gap-14 lg:grid-cols-3 lg:gap-12">
              {Array.from({ length: 3 }, (_, i) => (
                <li key={i} className="border-t border-hairline pt-6 sm:pt-8">
                  <SkeletonLine className="h-5 w-[min(14rem,70%)] sm:h-6" />
                  <div className="mt-3 max-w-[44ch] space-y-3 sm:mt-4">
                    {Array.from({ length: 4 }, (_, j) => (
                      <SkeletonLine
                        key={j}
                        className={`h-3 ${j === 3 ? "w-[48%]" : "w-full"}`}
                      />
                    ))}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* the branches */}
        <section className="border-t border-hairline bg-paper">
          <div className="mx-auto max-w-[84rem] px-4 py-14 sm:px-8 lg:px-10 lg:py-20">
            <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
              <SkeletonBox className="min-h-[18rem] w-full lg:min-h-[460px] xl:min-h-[500px]" />
              <div className="space-y-8">
                {Array.from({ length: 3 }, (_, i) => (
                  <div key={i} className="border-t border-hairline pt-5">
                    <SkeletonLine className="h-4 w-40" />
                    <SkeletonLine className="mt-3 h-3 w-full max-w-[42ch]" />
                    <SkeletonLine className="mt-2 h-3 w-[58%]" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    </SkeletonScreen>
  );
}
