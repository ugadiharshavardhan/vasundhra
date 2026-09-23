"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Lockup } from "./Logo";
import { NavbarSearch } from "./NavbarSearch";
import { MusicButton, useHouseMusic } from "./HouseMusic";

/* Split either side of the centred lockup, in the order a visitor is most
   likely to want them. */
const NAV_LEFT = [
  { href: "/our-story", label: "Our story" },
  { href: "/jewellery", label: "Jewellery" },
  { href: "/wedding", label: "Wedding" },
];

/* Experience sits here rather than at the end of the left-hand row, which
   also evens the bar: three sections either side of the lockup. */
const NAV_RIGHT = [
  { href: "/experience", label: "Experience" },
  { href: "/news", label: "News" },
  { href: "/gallery", label: "Gallery" },
];

/* Private viewing is not in that row. It stands past the rule at the end
   of the bar, as Visit, with the glass beside it — see VisitMark. The
   drawer still lists it under its full name, where there is room for it
   and no rule to say what it belongs to. */
const PRIVATE_VIEWING = { href: "/private-viewing", label: "Private viewing" };

const NAV_ALL = [...NAV_LEFT, ...NAV_RIGHT, PRIVATE_VIEWING];

/* The size every word in the masthead is set at — the sections and the
   VISIT mark alike. One constant, so the row stays one row. */
const NAV_SIZE = "text-sm lg:text-[0.95rem]";

/* Everything that decides how a word in the masthead is set. Every word in
   the bar takes this — the sections and the Visit link alike — so they
   cannot be set differently. Visit was given a face, a weight and a case of
   its own for a while, to mark it as the thing you do rather than a place
   to go; it read as the odd one out instead, which is what it was. */
const NAV_TYPE = `script ${NAV_SIZE} font-medium tracking-[0.02em]`;

/* And how it is coloured: paper over the film, ink on the paper, with the
   current section underlined. */
const navTone = (isHero, active) =>
  isHero
    ? active
      ? "border-paper text-white drop-shadow-sm"
      : "border-transparent text-paper/90 hover:text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]"
    : active
    ? "border-earth text-ink"
    : "border-transparent text-soft hover:text-ink";

const NAV_LINK = "whitespace-nowrap border-b pb-0.5 transition-colors";

function NavList({ items, pathname, isHero = false, className = "" }) {
  return (
    <ul className={`${NAV_TYPE} flex items-center gap-6 lg:gap-8 ${className}`}>
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`${NAV_LINK} ${navTone(isHero, active)}`}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/* The end of the bar: Visit, a hairline, the glass.

   The word is set and coloured exactly as the sections are — same family,
   size, weight, tracking, case and tone, from NAV_TYPE and navTone — and
   it underlines itself on its own route as they do. What marks it out is
   only where it stands: past the rule, with the search beside it.

   The rule is drawn from `currentColor` at low opacity so it follows the
   masthead over the hero, where everything is paper-white on the film,
   without a second colour being named for it. */
function VisitMark({ isHero, pathname, children }) {
  return (
    <div
      className={`${NAV_TYPE} flex items-center gap-3 sm:gap-4 ${
        isHero ? "text-paper" : "text-soft"
      }`}
    >
      <Link
        href={PRIVATE_VIEWING.href}
        aria-current={pathname === PRIVATE_VIEWING.href ? "page" : undefined}
        className={`${NAV_LINK} ${navTone(isHero, pathname === PRIVATE_VIEWING.href)}`}
      >
        Visit
      </Link>
      <span aria-hidden="true" className="h-4 w-px bg-current opacity-30" />
      {children}
    </div>
  );
}

/* The masthead: the wordmark centred, the sections either side of it.
   Transparent with paper/white contrast over the hero section;
   solid paper with hairline border across other sections and routes. */
export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [inHero, setInHero] = useState(true);
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);
  const music = useHouseMusic();

  /* The dashboard has no header, so no button to stop the music with. */
  const isAdmin = pathname?.startsWith("/admin");
  const { on: musicOn, toggle: toggleMusic } = music;
  useEffect(() => {
    if (isAdmin && musicOn) toggleMusic();
  }, [isAdmin, musicOn, toggleMusic]);

  useEffect(() => {
    let accumulatedUp = 0;

    const handleScroll = () => {
      const currentScrollY = window.scrollY || 0;

      // Determine if we are still over the hero section
      if (pathname === "/") {
        if (currentScrollY <= 10) {
          setInHero(true);
        } else {
          const heroEl = document.getElementById("top");
          const heroBottom = heroEl
            ? heroEl.getBoundingClientRect().bottom
            : ((window.innerHeight || 800) - currentScrollY);
          setInHero(heroBottom > 60);
        }
      } else {
        setInHero(false);
      }

      if (currentScrollY <= 10) {
        setScrolled(false);
        setVisible(true);
        accumulatedUp = 0;
        lastScrollY.current = currentScrollY;
        return;
      }

      setScrolled(true);

      // An open drawer keeps its own header on screen.
      if (open) {
        setVisible(true);
        lastScrollY.current = currentScrollY;
        return;
      }

      const diff = currentScrollY - lastScrollY.current;

      if (currentScrollY <= 60) {
        setVisible(true);
      } else if (diff > 0) {
        setVisible(false);
        accumulatedUp = 0;
      } else if (diff < 0) {
        accumulatedUp += Math.abs(diff);
        if (accumulatedUp > 6) setVisible(true);
      }

      lastScrollY.current = currentScrollY;
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [open, pathname]);

  /* Reset header state cleanly on route transitions without frame glitches */
  useEffect(() => {
    const scrollY = typeof window !== "undefined" ? window.scrollY || 0 : 0;
    lastScrollY.current = scrollY;
    setOpen(false);
    setVisible(true);
    setScrolled(scrollY > 10);
    if (pathname === "/") {
      if (scrollY <= 10) {
        setInHero(true);
      } else {
        const heroEl = document.getElementById("top");
        const heroBottom = heroEl
          ? heroEl.getBoundingClientRect().bottom
          : ((window.innerHeight || 800) - scrollY);
        setInHero(heroBottom > 60);
      }
    } else {
      setInHero(false);
    }
  }, [pathname]);

  // Escape is the expected way out of an open menu.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  /* Over the home masthead, which pulls itself up under this header. */
  const overHomeHero =
    pathname === "/" &&
    !open &&
    (inHero || (typeof window !== "undefined" && (window.scrollY || 0) <= 10));

  /* Hero mode is white type with a shadow under it, for a header standing
     on a dark picture. It was switched off while the home masthead was
     painted parchment, which wanted the header's ordinary ink. The
     masthead is a film again (see components/Hero.jsx), so it is back:
     over parchment this rule would have been wrong, and over the film the
     ink it left behind was all but invisible.

     Our Story's head is transparent too, but it is not a picture, so it
     keeps the ink — which is why this is `overHomeHero` and not
     `isTransparent`. */
  const isHero = overHomeHero;

  // Transparent header: over home hero or at top of Our Story hero
  const isTransparent =
    !open &&
    (overHomeHero || (pathname === "/our-story" && !scrolled));

  if (isAdmin) return null;

  return (
    <header
      style={{
        transform: visible ? "translateY(0)" : "translateY(-105%)",
        transition:
          "transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.3s ease, border-color 0.3s ease",
      }}
      className={`fixed inset-x-0 top-0 z-50 ${visible ? "" : "pointer-events-none"} ${
        isTransparent
          ? "bg-transparent border-b border-transparent shadow-none"
          : `bg-paper ${
              scrolled || open
                ? "border-b border-hairline shadow-xs"
                : "border-b border-transparent"
            }`
      }`}
    >
      <div className="mx-auto grid h-[var(--header-h)] max-w-[84rem] grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 sm:px-8 lg:px-10">
        <div className="hidden justify-start lg:flex">
          <NavList items={NAV_LEFT} pathname={pathname} isHero={isHero} />
        </div>

        {/* the mobile counterpart of the left-hand sections: the drawer
            toggle alone, as an icon — "Menu"/"Close" only ever repeated
            what the glyph already showed. */}
        <div className="flex items-center justify-self-start lg:hidden">
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className={`flex h-9 w-9 items-center justify-center transition-colors ${
              isHero
                ? "text-paper hover:text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]"
                : "text-soft hover:text-ink"
            }`}
          >
            <span aria-hidden="true" className="flex h-3 w-4 flex-col justify-between">
              <span
                className={`h-px w-full bg-current transition-transform ${
                  open ? "translate-y-[5.5px] rotate-45" : ""
                }`}
              />
              <span
                className={`h-px w-full bg-current transition-opacity ${
                  open ? "opacity-0" : ""
                }`}
              />
              <span
                className={`h-px w-full bg-current transition-transform ${
                  open ? "-translate-y-[5.5px] -rotate-45" : ""
                }`}
              />
            </span>
          </button>
        </div>

        <Link
          href="/"
          aria-label="Vasundhara, countless tales of precious"
          className={`justify-self-center transition-colors ${
            isHero
              ? "text-paper drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] hover:text-white"
              : "text-earth hover:text-bark"
          }`}
        >
          <Lockup
            className="h-6 w-auto sm:h-8 lg:h-10"
            title="Vasundhara, countless tales of precious"
          />
        </Link>

        <div className="hidden justify-end items-center gap-5 xl:gap-7 lg:flex">
          <NavList items={NAV_RIGHT} pathname={pathname} isHero={isHero} />
          <div className="flex items-center gap-3">
            <VisitMark isHero={isHero} pathname={pathname}>
              <NavbarSearch isHero={isHero} />
            </VisitMark>
            <MusicButton {...music} isHero={isHero} />
          </div>
        </div>

        {/* The mobile counterpart of the right-hand side: the same mark,
            and the music. Below 640px VISIT and its rule step aside — the
            drawer carries the link there — and the glass stands alone, so
            the end of the bar never crowds the lockup. */}
        <div className="flex items-center gap-3 justify-self-end lg:hidden">
          <span className="hidden sm:block">
            <VisitMark isHero={isHero} pathname={pathname}>
              <NavbarSearch isHero={isHero} />
            </VisitMark>
          </span>
          <span className="sm:hidden">
            <NavbarSearch isHero={isHero} />
          </span>
          <MusicButton {...music} isHero={isHero} round />
        </div>
      </div>

      <nav
        id="site-menu"
        aria-label="Primary"
        hidden={!open}
        className="border-t border-hairline bg-paper lg:hidden"
      >
        <ul className="script mx-auto max-w-[84rem] px-6 py-2">
          {NAV_ALL.map((item) => (
            <li key={item.href} className="border-b border-hairline last:border-b-0">
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={pathname === item.href ? "page" : undefined}
                className="block py-2.5 text-sm sm:py-3.5 sm:text-[0.95rem] font-medium text-ink transition-colors hover:text-bark"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
