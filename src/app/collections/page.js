import { permanentRedirect } from "next/navigation";

/* The sketchbook moved to /gallery when the navigation was reduced to five
   pages. Old links continue to resolve. */
export default function CollectionsPage() {
  permanentRedirect("/gallery");
}
