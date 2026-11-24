import localFont from "next/font/local";
import { HouseMotion } from "@/components/HouseMotion";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Chatbot } from "@/components/Chatbot";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { PrivateViewingProvider } from "@/components/PrivateViewingModal";
import { ContactModalProvider } from "@/components/ContactModal";
import { SearchModalProvider } from "@/components/SearchModal";
import { SmoothScroll } from "@/components/SmoothScroll";
import { StableImages } from "@/components/StableImages";
import { getSiteSettings } from "@/lib/siteSettings";
import { SiteSettingsProvider } from "@/components/SiteSettingsProvider";
import "./globals.css";

// Keep the existing typefaces bundled locally so builds work without Google Fonts.
const jost = localFont({
  src: [{ path: "./fonts/jost-normal.woff2", weight: "400 500", style: "normal" }, { path: "./fonts/jost-italic.woff2", weight: "400 500", style: "italic" }],
  variable: "--font-jost",
  display: "swap",
  fallback: ["Century Gothic", "Avenir Next", "Avenir", "sans-serif"],
});

const baskervville = localFont({
  src: [{ path: "./fonts/baskervville-normal.woff2", weight: "400", style: "normal" }, { path: "./fonts/baskervville-italic.woff2", weight: "400", style: "italic" }],
  variable: "--font-baskervville",
  display: "swap",
  fallback: ["Baskerville", "Baskerville Old Face", "Georgia", "serif"],
});

const libreBaskerville = localFont({
  src: [{ path: "./fonts/libreBaskerville-normal.woff2", weight: "400 700", style: "normal" }, { path: "./fonts/libreBaskerville-italic.woff2", weight: "400 700", style: "italic" }],
  variable: "--font-libre-baskerville",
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
        <SmoothScroll />
        <HouseMotion />
        <StableImages />
        <SiteSettingsProvider settings={settings}>
          <SearchModalProvider>
            <ContactModalProvider>
              <PrivateViewingProvider>
                <SiteHeader />
                <div className="pt-[var(--header-h)]">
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
