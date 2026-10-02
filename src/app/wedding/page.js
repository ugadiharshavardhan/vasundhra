import { permanentRedirect } from "next/navigation";

/* The wedding collection has been consolidated into the unified Jewellery archive.
   Redirects visitors and bookmarks directly to the Bridal category. */
export default function WeddingPage() {
  permanentRedirect("/jewellery?category=bridal");
}
