"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Lockup } from "./Logo";
import { useContactModal } from "./ContactModal";
import { useSearchModal } from "./SearchModal";
import { useSiteSettings } from "./SiteSettingsProvider";
import { whatsappHref } from "@/data/siteSettings";
import { GoldRule } from "./Folio";

const ICONS = {
  instagram: (
    <svg className="h-[18px] w-[18px]" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  ),
  facebook: (
    <svg className="h-[18px] w-[18px]" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  ),
  whatsapp: (
    <svg className="h-[18px] w-[18px]" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.297.144.35.491 1.199.534 1.286.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.087-.178.181-.077.355.101.173.449.741.964 1.2 0.662.591 1.221.774 1.394.86.173.086.275.072.376-.044.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087.159.058 1.011.477 1.184.564.173.087.289.13.332.202.043.072.043.419-.101.824z" />
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 1.892.525 3.662 1.438 5.176L2 22l5.01-1.397C8.423 21.464 10.155 22 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18.25c-1.637 0-3.16-.484-4.437-1.317l-.318-.207-3.037.848.845-2.973-.223-.335C3.93 14.945 3.45 13.52 3.45 12c0-4.714 3.836-8.55 8.55-8.55 4.715 0 8.55 3.836 8.55 8.55 0 4.714-3.835 8.25-8.55 8.25z" />
    </svg>
  ),
  youtube: (
    <svg className="h-[18px] w-[18px]" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
    </svg>
  ),
  pinterest: (
    <svg className="h-[18px] w-[18px]" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 0 1 .083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146 1.124.347 2.317.535 3.554.535 6.607 0 11.985-5.365 11.985-11.987C23.97 5.39 18.592.026 11.985.026L12.017 0z"/>
    </svg>
  ),
};

const SECTIONS = [
  { href: "/jewellery", label: "Jewellery" },
  { href: "/our-story", label: "Our story" },
  { href: "/schemes", label: "Jewellery Savings" },
  { href: "/news", label: "News & Exhibitions" },
  { href: "/#our-store", label: "Visit Us" },
  { href: "/contact", label: "Contact Us" },
  { href: "/private-viewing", label: "Book a Private Viewing" },
];

/* The footer carries an archival header strip, followed by the lockup and sections.
   It is the deepest parchment in the palette, on every page (.site-footer in
   globals.css), with the paper's grain, and the house mark in gold set into
   the rule under the quick links. */
export function SiteFooter() {
  const pathname = usePathname();
  const { openContactModal } = useContactModal();
  const { openSearch } = useSearchModal();
  const settings = useSiteSettings();

  if (pathname?.startsWith("/admin")) return null;

  const waHref = whatsappHref(settings);
  const activeSocials = [
    settings?.instagram_url && { name: "Instagram", href: settings.instagram_url, icon: ICONS.instagram },
    settings?.facebook_url && { name: "Facebook", href: settings.facebook_url, icon: ICONS.facebook },
    waHref && { name: "WhatsApp", href: waHref, icon: ICONS.whatsapp },
    settings?.youtube_url && { name: "YouTube", href: settings.youtube_url, icon: ICONS.youtube },
    settings?.pinterest_url && { name: "Pinterest", href: settings.pinterest_url, icon: ICONS.pinterest },
  ].filter(Boolean);

  return (
    <footer id="visit" className="site-footer relative border-t border-gold/35">
      {/* ── Top Navigation Strip ── */}
      <div className="py-3.5 sm:py-6">
        <div className="mx-auto max-w-[84rem] px-4 sm:px-8 lg:px-10">
          <nav aria-label="Quick links" className="flex flex-col sm:flex-row items-center justify-center gap-y-2.5 gap-x-8 lg:gap-x-11 text-[0.7rem] sm:text-sm tracking-wide text-soft/90">
            {/* First line on mobile: Search, About Us */}
            <ul className="flex flex-wrap items-center justify-center gap-5 sm:gap-8 lg:gap-11">
              <li>
                <button
                  type="button"
                  onClick={openSearch}
                  className="transition-colors duration-200 hover:text-earth cursor-pointer flex items-center gap-1.5"
                >
                  <svg className="h-3.5 w-3.5 opacity-75" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z" />
                  </svg>
                  Search
                </button>
              </li>

              <li>
                <Link
                  href="/our-story"
                  className="transition-colors duration-200 hover:text-earth"
                >
                  About Us
                </Link>
              </li>

            </ul>

            {/* Second line on mobile: Privacy Policy, Terms and Conditions, Contact Us */}
            <ul className="flex flex-wrap items-center justify-center gap-5 sm:gap-8 lg:gap-11">
              <li>
                <Link
                  href="/privacy"
                  className="transition-colors duration-200 hover:text-earth"
                >
                  Privacy Policy
                </Link>
              </li>

              <li>
                <Link
                  href="/terms"
                  className="transition-colors duration-200 hover:text-earth"
                >
                  Terms and Conditions
                </Link>
              </li>

              <li>
                <button
                  type="button"
                  onClick={openContactModal}
                  className="transition-colors duration-200 hover:text-earth cursor-pointer"
                >
                  Contact Us
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      <div aria-hidden="true" className="flex items-center">
        <span className="h-px flex-1 bg-gold/50" />
        <GoldRule className="h-2.5 w-28 shrink-0 opacity-50" />
        <span className="h-px flex-1 bg-gold/50" />
      </div>

      <div className="mx-auto max-w-[84rem] px-4 py-10 sm:px-8 sm:py-14 lg:py-16 lg:px-10">
        <div className="flex flex-col items-center gap-8 md:flex-row md:items-start md:justify-between">
          <div className="text-center md:text-left">
          <Link href="/" aria-label="Vasundhara, countless tales of precious" className="text-earth">
            <Lockup
              className="h-8 w-auto sm:h-11"
              title="Vasundhara, countless tales of precious"
            />
          </Link>
          <p className="mt-3 max-w-[30ch] text-base leading-snug text-ink/75">For the pieces you choose today, and the stories they become part of.</p>
          </div>

          <nav aria-label="Footer">
            <ul className="script flex flex-wrap items-center justify-center gap-x-7 gap-y-3 md:justify-end">
              {SECTIONS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-soft transition-colors hover:text-ink"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col items-center gap-6 border-t border-gold/25 pt-8 sm:flex-row sm:justify-between">
          <p className="script figures text-faint">
            © {new Date().getFullYear()} Vasundhara Diamond Roof Pvt Ltd.
          </p>

          <ul className="flex items-center gap-5">
            {activeSocials.map((social) => (
              <li key={social.name}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  className="block text-faint transition-colors hover:text-earth"
                >
                  {social.icon}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
