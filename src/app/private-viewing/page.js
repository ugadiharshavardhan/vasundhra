import { EB_Garamond } from "next/font/google";
import { PrivateViewingPageClient } from "./PrivateViewingPageClient";

/* The booking card's face. Loaded here rather than in the root layout so
   only this page pays for it; self-hosted by next/font like Jost. */
const garamond = EB_Garamond({
  variable: "--font-garamond",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "Private Viewing & Salon Consultations",
  description:
    "Request an exclusive private viewing at our salons in Hyderabad, Vijayawada, or Visakhapatnam. Experience personalized consultation with our master gemmologists.",
};

export default function PrivateViewingPage() {
  return <PrivateViewingPageClient fontClassName={garamond.variable} />;
}
