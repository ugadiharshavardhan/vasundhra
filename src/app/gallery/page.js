import { SketchbookFrame } from "@/components/SketchbookFrame";

export const metadata = {
  title: "Archival Sketchbook | Vasundhara Diamond Roof",
  description:
    "An interactive archival sketchbook of plates: drag a page to turn it, and drag the loupe glass across it to inspect closer.",
};

export default function GalleryPage() {
  return (
    <main className="w-full bg-[#f6f2ea] min-h-[calc(100dvh-var(--header-h))]">
      <SketchbookFrame className="block h-[calc(100dvh-var(--header-h))] w-full border-0" />
    </main>
  );
}
