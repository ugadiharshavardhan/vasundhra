import {
  SkeletonBox,
  SkeletonLine,
  SkeletonScreen,
} from "@/components/Skeleton";

/* The console reads the session cookie before it renders anything, so it
   is dynamic and this fallback is genuinely waited behind — a table
   header, the table picker, and rows. */
export default function Loading() {
  return (
    <SkeletonScreen label="Loading the admin console">
      <main className="min-h-screen bg-paper">
        <div className="mx-auto max-w-[90rem] px-4 py-10 sm:px-8 lg:px-10">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-hairline pb-6">
            <SkeletonLine className="h-7 w-56 sm:h-8" />
            <SkeletonLine className="h-3 w-40" />
          </div>

          {/* the table picker */}
          <div className="mt-8 flex flex-wrap gap-2 sm:gap-3">
            {Array.from({ length: 5 }, (_, i) => (
              <SkeletonBox
                key={i}
                className="h-10 w-28 border border-hairline sm:w-32"
              />
            ))}
          </div>

          {/* the rows */}
          <div className="mt-8 border border-hairline">
            <div className="grid grid-cols-4 gap-4 border-b border-hairline bg-leaf/50 px-4 py-3 sm:grid-cols-6 sm:px-5">
              {Array.from({ length: 6 }, (_, i) => (
                <SkeletonLine
                  key={i}
                  className={`h-2.5 w-full ${i > 3 ? "hidden sm:block" : ""}`}
                />
              ))}
            </div>

            {Array.from({ length: 8 }, (_, i) => (
              <div
                key={i}
                className="grid grid-cols-4 gap-4 border-b border-hairline px-4 py-4 last:border-b-0 sm:grid-cols-6 sm:px-5"
              >
                {Array.from({ length: 6 }, (_, j) => (
                  <SkeletonLine
                    key={j}
                    className={`h-3 w-full ${j > 3 ? "hidden sm:block" : ""}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </main>
    </SkeletonScreen>
  );
}
