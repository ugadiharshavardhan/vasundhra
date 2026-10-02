import { permanentRedirect } from "next/navigation";

/* The Gallery page has been renamed to Jewellery.
   Redirects visitors and legacy links to the unified Jewellery archive. */
export default function GalleryPage() {
  permanentRedirect("/jewellery");
}
