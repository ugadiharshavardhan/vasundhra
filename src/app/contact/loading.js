import {
  SkeletonBox,
  SkeletonLine,
  SkeletonScreen,
} from "@/components/Skeleton";

/* Contact: the eyebrowed masthead on its bottom rule, then the 12-column
   split — the enquiry form on seven, the three salons on five. The
   masthead here carries its own bottom border, so it is written out rather
   than taken from SkeletonMasthead. */
export default function Loading() {
  return (
    <SkeletonScreen label="Loading the contact page">
      <main className="min-h-screen bg-paper">
        <section className="border-b border-hairline bg-paper">
          <div className="mx-auto max-w-[84rem] px-4 pb-12 pt-12 sm:px-8 sm:pt-16 md:pt-20 lg:px-10 lg:pt-24">
            <div className="max-w-[48rem]">
              <SkeletonLine className="h-2.5 w-40" />
              <SkeletonLine className="mt-4 h-9 w-[min(26rem,80%)] sm:h-12 lg:h-16" />
              <div className="mt-6 max-w-[56ch] space-y-3">
                <SkeletonLine className="h-3.5 w-full" />
                <SkeletonLine className="h-3.5 w-[68%]" />
              </div>
            </div>
          </div>
        </section>

        <section className="bg-paper py-12 sm:py-16 lg:py-24">
          <div className="mx-auto max-w-[84rem] px-4 sm:px-8 lg:px-10">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
              {/* the form */}
              <div className="lg:col-span-7">
                <SkeletonLine className="h-5 w-48 sm:h-6" />
                <div className="mt-8 space-y-6">
                  {Array.from({ length: 4 }, (_, i) => (
                    <div key={i}>
                      <SkeletonLine className="h-2.5 w-24" />
                      <SkeletonBox className="mt-2.5 h-12 w-full border border-hairline" />
                    </div>
                  ))}
                  <div>
                    <SkeletonLine className="h-2.5 w-28" />
                    <SkeletonBox className="mt-2.5 h-32 w-full border border-hairline" />
                  </div>
                  <SkeletonBox className="h-12 w-44 border border-earth/40" />
                </div>
              </div>

              {/* the salons */}
              <div className="space-y-8 lg:col-span-5">
                {Array.from({ length: 3 }, (_, i) => (
                  <div key={i} className="border-t border-hairline pt-6">
                    <SkeletonLine className="h-4 w-36" />
                    <div className="mt-3 space-y-2.5">
                      <SkeletonLine className="h-3 w-full max-w-[40ch]" />
                      <SkeletonLine className="h-3 w-[72%]" />
                      <SkeletonLine className="h-3 w-[44%]" />
                    </div>
                    <SkeletonLine className="mt-4 h-3 w-28" />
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
