import { SkeletonScreen, SkeletonSketchbook } from "@/components/Skeleton";

/* Three categories here — bride, groom, engagement — against Jewellery's
   four, so the tab row is one shorter. Everything below it is the same
   screen. */
export default function Loading() {
  return (
    <SkeletonScreen label="Loading the wedding collection">
      <main>
        <SkeletonSketchbook tabs={3} />
      </main>
    </SkeletonScreen>
  );
}
