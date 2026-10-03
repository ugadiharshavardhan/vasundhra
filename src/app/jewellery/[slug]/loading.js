export default function JewelleryPieceLoading() {
  return (
    <main className="min-h-screen bg-paper pt-24 sm:pt-28 pb-16 sm:pb-24">
      <div className="mx-auto max-w-[84rem] px-4 sm:px-8 lg:px-12 animate-pulse">
        {/* Navigation Breadcrumb Skeleton */}
        <div className="mb-8 flex items-center justify-between border-b border-hairline/60 pb-4">
          <div className="h-3 w-40 bg-hairline rounded-[2px]" />
          <div className="h-3 w-20 bg-hairline rounded-[2px]" />
        </div>

        {/* Piece Details Showcase Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* Left Column: Image Skeleton (Exact aspect-[4/5] frame) */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div className="relative aspect-[4/5] w-full max-w-[34rem] overflow-hidden border border-hairline/80 bg-tan/40 flex flex-col items-center justify-center">
              <div className="h-10 w-10 rounded-full border border-earth/40 flex items-center justify-center mb-3">
                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-earth border-t-transparent" />
              </div>
              <span className="stamp text-[10px] text-faint uppercase tracking-widest">
                Loading Masterpiece...
              </span>
            </div>
          </div>

          {/* Right Column: Content Skeleton */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div>
              {/* Category skeleton */}
              <div className="h-3 w-28 bg-hairline rounded-[2px]" />

              {/* Title skeleton */}
              <div className="mt-4 h-9 sm:h-12 w-4/5 bg-hairline rounded-[2px]" />

              {/* Description skeleton */}
              <div className="mt-4 space-y-2">
                <div className="h-3 w-full bg-hairline rounded-[2px]" />
                <div className="h-3 w-5/6 bg-hairline rounded-[2px]" />
                <div className="h-3 w-3/5 bg-hairline rounded-[2px]" />
              </div>

              {/* Atelier Assurance skeleton */}
              <div className="mt-7 border border-hairline bg-leaf/20 p-5 sm:p-6 space-y-3">
                <div className="h-2.5 w-24 bg-hairline rounded-[2px]" />
                <div className="h-5 w-48 bg-hairline rounded-[2px]" />
                <div className="h-3 w-3/4 bg-hairline rounded-[2px]" />
              </div>

              {/* Specifications table skeleton */}
              <div className="mt-8 border-t border-hairline pt-6">
                <div className="h-3 w-36 bg-hairline rounded-[2px] mb-4" />
                <div className="space-y-3 border-b border-hairline pb-6">
                  {Array.from({ length: 5 }, (_, i) => (
                    <div key={i} className="flex justify-between items-center">
                      <div className="h-2.5 w-24 bg-hairline rounded-[2px]" />
                      <div className="h-2.5 w-32 bg-hairline rounded-[2px]" />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* CTAs skeleton */}
            <div className="mt-8 flex flex-col sm:flex-row gap-3 pt-2">
              <div className="h-12 flex-1 bg-hairline/80 rounded-[2px]" />
              <div className="h-12 flex-1 bg-hairline/50 rounded-[2px]" />
            </div>
          </div>
        </div>

        {/* Other Pieces in Jewellery Skeleton */}
        <section className="mt-16 sm:mt-24 border-t border-hairline/80 pt-12 sm:pt-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <div className="h-2.5 w-32 bg-hairline rounded-[2px] mb-2" />
              <div className="h-7 w-56 bg-hairline rounded-[2px]" />
            </div>
            <div className="h-3 w-28 bg-hairline rounded-[2px]" />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:gap-6">
            {Array.from({ length: 3 }, (_, idx) => (
              <div key={idx} className="flex flex-col space-y-2">
                <div className="aspect-[4/5] w-full bg-tan/30 border border-hairline/60 rounded-[2px]" />
                <div className="h-3 w-3/4 bg-hairline rounded-[2px]" />
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
