import { permanentRedirect } from "next/navigation";

/* The sketchbook moved to /jewellery when the navigation was unified.
   Old links continue to resolve. */
export default function CollectionsPage() {
  permanentRedirect("/jewellery");
}
