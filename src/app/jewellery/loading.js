import { SkeletonScreen, SkeletonSketchbook } from "@/components/Skeleton";

/* Jewellery reads ?category= to open on a shelf, which makes it render per
   request rather than at build — so this is the fallback a visitor actually
   waits behind, not one that only appears on a cold client navigation. */
export default function Loading() {
  return (
    <SkeletonScreen label="Loading the jewellery catalogue">
      <main>
        <SkeletonSketchbook tabs={4} />
      </main>
    </SkeletonScreen>
  );
}
