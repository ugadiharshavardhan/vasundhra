import { SkeletonLine, SkeletonPlate } from "@/components/Skeleton";

export default function Loading() {
  return (
    <main aria-busy="true" aria-label="Loading jewellery" className="mx-auto max-w-[84rem] px-4 pb-16 pt-10 sm:px-8 sm:pt-16 lg:px-10">
      <SkeletonLine className="h-3 w-28" />
      <SkeletonLine className="mt-4 h-12 w-[min(34rem,100%)]" />
      <SkeletonLine className="mt-6 h-11 w-[min(38rem,100%)]" />
      <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5">
        {[0, 1, 2, 3, 4, 5].map((index) => <li key={index}><SkeletonPlate /></li>)}
      </ul>
    </main>
  );
}
