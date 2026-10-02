import {
  SkeletonLine,
  SkeletonPlate,
  SkeletonScreen,
  SkeletonWall,
} from "@/components/Skeleton";

/* Loading skeleton for the Jewellery salon archive */
export default function Loading() {
  return (
    <SkeletonScreen label="Loading the jewellery collection">
      <main>
        <section className="bg-paper">
          <div className="relative overflow-hidden lg:grid lg:grid-cols-[minmax(0,29rem)_minmax(0,1fr)] lg:items-center lg:pl-[max(2.5rem,calc((100vw-84rem)/2+2.5rem))]">
            <div className="px-4 pt-10 sm:px-8 sm:pt-14 md:pt-18 lg:px-0 lg:py-20">
              <SkeletonLine className="h-2.5 w-28" />
              <SkeletonLine className="mt-4 h-9 w-[min(24rem,80%)] sm:h-12 lg:h-16" />
              <div className="mt-4 max-w-[40ch] space-y-3 sm:mt-6">
                <SkeletonLine className="h-3 w-full" />
                <SkeletonLine className="h-3 w-[62%]" />
              </div>
              <div className="mt-6 flex gap-2">
                <SkeletonLine className="h-8 w-16" />
                <SkeletonLine className="h-8 w-20" />
                <SkeletonLine className="h-8 w-24" />
                <SkeletonLine className="h-8 w-18" />
              </div>
            </div>

            <div className="h-[24rem] sm:h-[32rem] lg:h-[min(84vh,50rem)]">
              <SkeletonWall />
            </div>
          </div>

          <div className="mx-auto max-w-[84rem] px-4 pb-12 pt-6 sm:px-8 sm:pb-16 md:pb-20 lg:px-10 lg:pb-28 lg:pt-10">
            <SkeletonLine className="h-6 w-52" />

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2.5 border-y border-hairline py-3.5 sm:mt-6 sm:gap-x-7 sm:gap-y-3 sm:py-4">
              {["w-12", "w-20", "w-24", "w-16"].map((w, i) => (
                <div key={i} className="flex items-baseline gap-2">
                  <SkeletonLine className={`h-3 ${w}`} />
                </div>
              ))}
            </div>

            <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-6 sm:mt-10 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-8 lg:gap-x-8 lg:gap-y-12">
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
