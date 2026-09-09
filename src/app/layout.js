import { Jost } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Chatbot } from "@/components/Chatbot";
import { PrivateViewingProvider } from "@/components/PrivateViewingModal";
import { ContactModalProvider } from "@/components/ContactModal";
import { SearchModalProvider } from "@/components/SearchModal";
import { SmoothScroll } from "@/components/SmoothScroll";
import "./globals.css";

/* The brand face is Futura, which is licensed and cannot ship here. It is
   declared in globals.css as `Futura House`, asking for the visitor's own
   installed copy first and then for the files the house drops into
   public/brand/fonts — see the README there.

   Jost stands behind it in the stack and is what most visitors will actually
   see today: a geometric sans drawn as a Futura substitute, self-hosted by
   next/font so there is no request to Google and no layout shift. Both of the
   weights the site uses are loaded — 400 for running text, 500 for headings,
   navigation and every label. */
const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  display: "swap",
  fallback: ["Century Gothic", "Avenir Next", "Avenir", "sans-serif"],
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
  themeColor: "#f1e8d7",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${jost.variable} h-full`}>
      <body className="min-h-full bg-paper">
        <SmoothScroll />
        <SearchModalProvider>
          <ContactModalProvider>
            <PrivateViewingProvider>
              <SiteHeader />
              {/* clears the fixed header without any page having to know its height */}
              <div className="pt-[var(--header-h)]">{children}</div>
              <Chatbot />
              <SiteFooter />
            </PrivateViewingProvider>
          </ContactModalProvider>
        </SearchModalProvider>
      </body>
    </html>
  );
}
