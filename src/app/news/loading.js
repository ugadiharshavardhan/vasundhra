import { SkeletonBox, SkeletonLine, SkeletonScreen } from "@/components/Skeleton";

/* News is three columns from lg — a margin either side, where the page
   stands its miniatures, and the dispatches in the 44vw between them —
   and one centred column below that. The head and the cards are copied
   from the page so nothing moves when it arrives. The margins stay empty
   here: a placeholder the shape of a peacock would only be a grey peacock.

   News reads ?page=, so it renders per request and this is the fallback a
   visitor actually waits behind when they press "View more". */
export default function Loading() {
  return (
    <SkeletonScreen label="Loading the newsroom">
      <main className="bg-paper lg:grid lg:grid-cols-[1fr_44vw_1fr]">
        <div className="hidden lg:block" />

        <div className="min-w-0">
          <div className="mx-auto flex max-w-[40rem] flex-col items-center px-4 pb-10 pt-12 sm:px-8 sm:pb-12 sm:pt-16 md:pt-20 lg:max-w-none lg:px-0 lg:pt-24">
            <SkeletonLine className="h-2.5 w-36" />
            <SkeletonLine className="mt-4 h-9 w-40 sm:h-12 sm:w-52 lg:h-16 lg:w-60" />
            <div className="mt-6 w-[min(46ch,90%)] space-y-3">
              <SkeletonLine className="h-3.5 w-full" />
              <SkeletonLine className="mx-auto h-3.5 w-[62%]" />
            </div>
          </div>

          <ol className="mx-auto flex max-w-[40rem] flex-col gap-6 px-4 pb-16 sm:gap-8 sm:px-8 sm:pb-24 lg:max-w-none lg:px-0 lg:pb-32">
            {Array.from({ length: 3 }, (_, i) => (
              <li key={i} className="overflow-hidden border border-hairline/90 bg-leaf">
                <SkeletonBox className="aspect-[5/2] w-full" />
                <div className="px-5 py-5 sm:px-7 sm:py-6">
                  <div className="flex items-center gap-2.5">
                    <SkeletonLine className="h-2.5 w-20" />
                    <SkeletonLine className="h-2.5 w-24" />
                  </div>
                  <SkeletonLine className="mt-4 h-5 w-[min(22rem,86%)]" />
                  <div className="mt-4 space-y-3">
                    <SkeletonLine className="h-3 w-full" />
                    <SkeletonLine className="h-3 w-[62%]" />
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="hidden lg:block" />
      </main>
    </SkeletonScreen>
  );
}
