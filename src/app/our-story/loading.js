import {
  SkeletonBox,
  SkeletonLine,
  SkeletonProseBlock,
  SkeletonScreen,
} from "@/components/Skeleton";

/* Our story: the eyebrowed masthead on its rule, the business chapters,
   then the founders — portraits with a name and a line under each. */
export default function Loading() {
  return (
    <SkeletonScreen label="Loading our story">
      <main className="min-h-screen bg-paper">
        <section className="border-b border-hairline/60 bg-paper">
          <div className="mx-auto max-w-[84rem] px-4 pb-8 pt-12 sm:px-8 sm:pt-16 md:pt-20 lg:px-10 lg:pt-24">
            <SkeletonLine className="h-2.5 w-32" />
            <SkeletonLine className="mt-4 h-9 w-[min(22rem,72%)] sm:h-12 lg:h-16" />
          </div>
        </section>

        <section className="bg-paper py-12 sm:py-16 lg:py-24">
          <div className="mx-auto max-w-[84rem] space-y-12 px-4 sm:px-8 lg:space-y-16 lg:px-10">
            <SkeletonProseBlock lines={5} />
            <SkeletonProseBlock lines={4} />
          </div>
        </section>

        {/* the family */}
        <section className="border-t border-hairline bg-paper py-12 sm:py-16 lg:py-24">
          <div className="mx-auto max-w-[84rem] px-4 sm:px-8 lg:px-10">
            <SkeletonLine className="h-2.5 w-28" />
            <SkeletonLine className="mt-4 h-7 w-[min(20rem,66%)] sm:h-9" />

            <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
              {Array.from({ length: 3 }, (_, i) => (
                <li key={i}>
                  <SkeletonBox className="aspect-[4/5] w-full" />
                  <SkeletonLine className="mt-4 h-4 w-40" />
                  <SkeletonLine className="mt-2.5 h-3 w-28" />
                  <div className="mt-4 space-y-2.5">
                    <SkeletonLine className="h-3 w-full" />
                    <SkeletonLine className="h-3 w-[64%]" />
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
