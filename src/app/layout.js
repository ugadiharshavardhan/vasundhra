import { Libre_Baskerville, Jost } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PrivateViewingProvider } from "@/components/PrivateViewingModal";
import { SmoothScroll } from "@/components/SmoothScroll";
import "./globals.css";

/* The guidelines specify Baskerville and Futura Medium. Neither is served by
   Google Fonts, so each is matched: Libre Baskerville is a faithful Baskerville
   revival, and Jost is the standard geometric substitute for Futura. */
const baskerville = Libre_Baskerville({
  variable: "--font-baskerville",
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: {
    default: "Vasundhara — Countless Tales of Precious",
    template: "%s — Vasundhara",
  },
  description:
    "A house of diamonds and fine jewellery, where every piece carries a story of tradition, craftsmanship and heritage.",
};

export const viewport = {
  themeColor: "#ece7dc",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${baskerville.variable} ${jost.variable} h-full`}>
      <body className="min-h-full">
        <SmoothScroll />
        <PrivateViewingProvider>
          <SiteHeader />
          {/* clears the fixed header without any page having to know its height */}
          <div className="pt-[var(--header-h)]">{children}</div>
          <SiteFooter />
        </PrivateViewingProvider>
      </body>
    </html>
  );
}


