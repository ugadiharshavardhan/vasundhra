"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Lockup } from "./Logo";

/* Split either side of the centred lockup, in the order a visitor is most
   likely to want them. */
const NAV_LEFT = [
  { href: "/jewellery", label: "Jewellery" },
  { href: "/wedding", label: "Wedding" },
  { href: "/our-story", label: "Our story" },
  { href: "/experience", label: "Experience" },
];

const NAV_RIGHT = [
  { href: "/news", label: "News" },
  { href: "/gallery", label: "Gallery" },
  { href: "/private-viewing", label: "Private viewing" },
];

const NAV_ALL = [...NAV_LEFT, ...NAV_RIGHT];

function NavList({ items, pathname, className = "" }) {
  return (
    <ul className={`script flex items-center gap-6 lg:gap-8 ${className}`}>
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`whitespace-nowrap border-b pb-0.5 transition-colors ${
                active
                  ? "border-earth text-ink"
                  : "border-transparent text-soft hover:text-ink"
              }`}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/* The masthead: the wordmark centred, the sections either side of it.

   It used to run two ways — transparent white-on-video over the home page's
   film, and paper everywhere else — which meant the navigation changed colour
   under the visitor and had to be legible against whatever frame the video
   happened to be on. The hero is paper now, so the header is paper always,
   and the only thing scrolling changes is whether it carries a rule. */
export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    let accumulatedUp = 0;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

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

      if (diff > 0) {
        setVisible(false);
        accumulatedUp = 0;
      } else if (diff < 0) {
        accumulatedUp += Math.abs(diff);
        if (accumulatedUp > 6) setVisible(true);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [open]);

  /* A new route arrives with the header showing and the drawer shut. This is
     adjusted during render rather than in an effect: an effect would paint the
     new page once with the previous route's header state and then correct it,
     which is the cascading render the lint rule is about. */
  const [renderedPath, setRenderedPath] = useState(pathname);
  if (pathname !== renderedPath) {
    setRenderedPath(pathname);
    setVisible(true);
    setOpen(false);
  }

  // The scroll baseline is a ref, so it belongs after paint rather than during.
  useEffect(() => {
    lastScrollY.current = window.scrollY;
  }, [pathname]);

  // Escape is the expected way out of an open menu.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      style={{
        transform: visible ? "translateY(0)" : "translateY(-105%)",
        transition: "transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.3s ease",
      }}
      className={`fixed inset-x-0 top-0 z-50 bg-paper ${visible ? "" : "pointer-events-none"} ${
        scrolled || open ? "border-b border-hairline" : "border-b border-transparent"
      }`}
    >
      <div className="mx-auto grid h-[var(--header-h)] max-w-[84rem] grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 sm:px-8 lg:px-10">
        <div className="hidden justify-start lg:flex">
          <NavList items={NAV_LEFT} pathname={pathname} />
        </div>

        {/* the mobile counterpart of the left-hand sections */}
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="site-menu"
          className="script flex items-center gap-2 justify-self-start text-soft transition-colors hover:text-ink lg:hidden"
        >
          <span aria-hidden="true" className="flex h-3 w-4 flex-col justify-between">
            <span className={`h-px w-full bg-current transition-transform ${open ? "translate-y-[5.5px] rotate-45" : ""}`} />
            <span className={`h-px w-full bg-current transition-opacity ${open ? "opacity-0" : ""}`} />
            <span className={`h-px w-full bg-current transition-transform ${open ? "-translate-y-[5.5px] -rotate-45" : ""}`} />
          </span>
          {open ? "Close" : "Menu"}
        </button>

        <Link
          href="/"
          aria-label="Vasundhara, countless tales of precious"
          className="justify-self-center text-earth transition-colors hover:text-bark"
        >
          <Lockup
            className="h-7 w-auto sm:h-8 lg:h-10"
            title="Vasundhara, countless tales of precious"
          />
        </Link>

        <div className="hidden justify-end lg:flex">
          <NavList items={NAV_RIGHT} pathname={pathname} />
        </div>

        {/* Below 640px this would sit hard against the lockup; the drawer
            carries it there, so it steps aside rather than crowding. */}
        <Link
          href="/private-viewing"
          className="script hidden justify-self-end whitespace-nowrap text-soft transition-colors hover:text-ink sm:block lg:hidden"
        >
          Private viewing
        </Link>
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
                className="block py-3.5 text-ink transition-colors hover:text-bark"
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
