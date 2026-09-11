import { SkeletonBox, SkeletonLine, SkeletonScreen } from "@/components/Skeleton";

/* The newsroom as it arrives: the masthead with its row of categories,
   the lead story laid wide, and a row of three cards, in the page's own
   84rem column.

   News reads ?category= and ?page=, so it renders per request and this is
   the fallback a visitor actually waits behind on every change of view. */
export default function Loading() {
  return (
    <SkeletonScreen label="Loading the newsroom">
      <main className="bg-paper">
        <div className="border-b border-hairline">
          <div className="mx-auto max-w-[84rem] px-4 pt-12 sm:px-8 sm:pt-16 md:pt-20 lg:px-10 lg:pt-24">
            <SkeletonLine className="h-2.5 w-28" />
            <SkeletonLine className="mt-4 h-8 w-[min(30rem,86%)] sm:h-11 lg:h-16" />
            <div className="mt-5 max-w-[56ch] space-y-3">
              <SkeletonLine className="h-3 w-full" />
              <SkeletonLine className="h-3 w-[55%]" />
            </div>
            <div className="mt-8 flex gap-6 pb-3.5 sm:mt-10 sm:gap-8">
              {["w-20", "w-20", "w-24", "w-24"].map((w, i) => (
                <SkeletonLine key={i} className={`h-3 ${w}`} />
              ))}
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-[84rem] px-4 py-10 sm:px-8 sm:py-14 lg:px-10 lg:py-16">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:items-center lg:gap-12">
            <SkeletonBox className="aspect-[16/10] w-full" />
            <div>
              <SkeletonLine className="h-2.5 w-44" />
              <SkeletonLine className="mt-5 h-7 w-[90%]" />
              <SkeletonLine className="mt-2 h-7 w-[64%]" />
              <SkeletonLine className="mt-5 h-3 w-full" />
              <SkeletonLine className="mt-2 h-3 w-[70%]" />
            </div>
          </div>

          <div className="mt-16 grid gap-x-8 gap-y-12 border-t border-hairline pt-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-10">
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i}>
                <SkeletonBox className="aspect-[16/10] w-full" />
                <SkeletonLine className="mt-5 h-2.5 w-36" />
                <SkeletonLine className="mt-4 h-5 w-[85%]" />
                <SkeletonLine className="mt-3 h-3 w-full" />
                <SkeletonLine className="mt-2 h-3 w-[60%]" />
              </div>
            ))}
          </div>
        </div>
      </main>
    </SkeletonScreen>
  );
}
