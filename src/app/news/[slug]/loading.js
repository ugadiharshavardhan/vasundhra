import { SkeletonBox, SkeletonLine, SkeletonScreen } from "@/components/Skeleton";

/* A story as it arrives: the breadcrumb, the headline and standfirst, the
   rule with the date and the share buttons, the photograph across the
   column, and the text beside its margin, in the article page's own
   measures. */
export default function Loading() {
  return (
    <SkeletonScreen label="Loading the story">
      <main className="bg-paper">
        <div className="mx-auto max-w-[84rem] px-4 pt-8 sm:px-8 sm:pt-12 lg:px-10 lg:pt-16">
          <SkeletonLine className="h-3 w-40" />
          <div className="mt-8 max-w-[54rem] sm:mt-10">
            <SkeletonLine className="h-2.5 w-24" />
            <SkeletonLine className="mt-5 h-8 w-[92%] sm:h-11 lg:h-14" />
            <SkeletonLine className="mt-3 h-8 w-[58%] sm:h-11 lg:h-14" />
            <div className="mt-6 max-w-[60ch] space-y-3">
              <SkeletonLine className="h-3.5 w-full" />
              <SkeletonLine className="h-3.5 w-[70%]" />
            </div>
          </div>
          <div className="mt-8 flex items-center justify-between border-y border-hairline py-4">
            <SkeletonLine className="h-3 w-44" />
            <SkeletonLine className="hidden h-9 w-48 sm:block" />
          </div>
        </div>

        <div className="mx-auto mt-8 max-w-[84rem] px-4 sm:mt-10 sm:px-8 lg:px-10">
          <SkeletonBox className="aspect-[16/10] w-full sm:aspect-[21/9]" />
        </div>

        <div className="mx-auto max-w-[84rem] px-4 pb-16 pt-10 sm:px-8 sm:pt-14 lg:px-10">
          <div className="max-w-[44rem] space-y-3">
            <SkeletonLine className="h-3.5 w-full" />
            <SkeletonLine className="h-3.5 w-full" />
            <SkeletonLine className="h-3.5 w-[80%]" />
          </div>
        </div>
      </main>
    </SkeletonScreen>
  );
}
