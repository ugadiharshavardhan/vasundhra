import { Baskervville, Libre_Baskerville, Jost } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Chatbot } from "@/components/Chatbot";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { PrivateViewingProvider } from "@/components/PrivateViewingModal";
import { ContactModalProvider } from "@/components/ContactModal";
import { SearchModalProvider } from "@/components/SearchModal";
import { SmoothScroll } from "@/components/SmoothScroll";
import { ScrollReveal } from "@/components/ScrollReveal";
import { StableImages } from "@/components/StableImages";
import { getSiteSettings } from "@/lib/siteSettings";
import { SiteSettingsProvider } from "@/components/SiteSettingsProvider";
import { InitialVideoLoader } from "@/components/InitialVideoLoader";
import "./globals.css";

/* The brand face is Futura Medium. It is declared in globals.css as
   both `Futura Medium` and `Futura House`, asking for the visitor's own
   installed copy first, then self-hosted woff files in public/brand/fonts.

   Jost stands behind it in the stack as a geometric sans fallback, self-hosted
   by next/font so there is no request to Google and no layout shift. */
const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  display: "swap",
  fallback: ["Century Gothic", "Avenir Next", "Avenir", "sans-serif"],
});

/* The faces for descriptions, running content, and form inputs:
   Baskerville family. Baskervville & Libre Baskerville provide crisp,
   readable serif typography across all screens and devices. */
const baskervville = Baskervville({
  variable: "--font-baskervville",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
  fallback: ["Baskerville", "Baskerville Old Face", "Georgia", "serif"],
});

const libreBaskerville = Libre_Baskerville({
  variable: "--font-libre-baskerville",
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  display: "swap",
  fallback: ["Baskerville", "Baskerville Old Face", "Georgia", "serif"],
});

export const metadata = {
  title: {
    default: "Vasundhara | Countless Tales of Precious",
    template: "%s | Vasundhara",
  },
  description:
    "A house of diamonds and fine jewellery, where every piece carries a story of tradition, craftsmanship and heritage.",
};

export const viewport = {
  themeColor: "#eddcc1",
};

export default async function RootLayout({ children }) {
  const settings = await getSiteSettings();

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${jost.variable} ${baskervville.variable} ${libreBaskerville.variable} h-full`}
    >
      <body className="min-h-full bg-paper">
        {/* Initial brand loading experience */}
        <InitialVideoLoader />
        <SmoothScroll />
        <ScrollReveal />
        <StableImages />
        <SiteSettingsProvider settings={settings}>
          <SearchModalProvider>
            <ContactModalProvider>
              <PrivateViewingProvider>
                <SiteHeader />
                {/* clears the fixed header without any page having to know its
                    height; ScrollReveal animates what is inside it */}
                <div data-reveal-root className="pt-[var(--header-h)]">
                  {children}
                </div>
                <WhatsAppButton />
                <Chatbot />
                <SiteFooter />
              </PrivateViewingProvider>
            </ContactModalProvider>
          </SearchModalProvider>
        </SiteSettingsProvider>
      </body>
    </html>
  );
}
