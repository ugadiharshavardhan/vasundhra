import { JewelleryGallery } from "@/components/JewelleryGallery";

export const metadata = {
  title: "Gallery",
  description:
    "The salon archive: every piece photographed as it left the workshop — uncut polki, kundan settings, step-cut court stones and gold worked by hand.",
};

/* The photographs. The book that used to live at this address has moved to
   the Jewellery page, where the four traditions it illustrates are; this
   route is now what its name says it is. */
export default function GalleryPage() {
  return (
    <main>
      <JewelleryGallery />
    </main>
  );
}
