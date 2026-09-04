"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Lockup } from "./Logo";

const NAV = [
  { href: "/jewellery", label: "Jewellery" },
  { href: "/our-story", label: "Our story" },
  { href: "/experience", label: "Experience" },
  { href: "/news", label: "News" },
  { href: "/gallery", label: "Gallery" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);

  const isHome = pathname === "/";
  // Transparent only when at the very top of the homepage (scrollY <= 15) and mobile menu closed
  const isTransparent = isHome && !scrolled && !open;

  useEffect(() => {
    let accumulatedUp = 0;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // When at the very top of page (within 10px)
      if (currentScrollY <= 10) {
        setScrolled(false);
        setVisible(true);
        accumulatedUp = 0;
        lastScrollY.current = currentScrollY;
        return;
      }

      // Past 10px from top
      setScrolled(true);

      // Always show if mobile menu drawer is open
      if (open) {
        setVisible(true);
        lastScrollY.current = currentScrollY;
        return;
      }

      const diff = currentScrollY - lastScrollY.current;

      // Scrolling DOWN: strictly hide navbar immediately on ANY downward motion
      if (diff > 0) {
        setVisible(false);
        accumulatedUp = 0;
      }
      // Scrolling UP: reveal navbar immediately when scrolling up
      else if (diff < 0) {
        accumulatedUp += Math.abs(diff);
        if (accumulatedUp > 6) {
          setVisible(true);
        }
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [open]);

  // When route changes, always reveal navbar and close mobile menu
  useEffect(() => {
    setVisible(true);
    setOpen(false);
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
        transition: "transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.3s ease, border-color 0.3s ease",
      }}
      className={`fixed inset-x-0 top-0 z-50 ${
        !visible ? "pointer-events-none" : ""
      } ${
        isTransparent
          ? "border-b border-transparent bg-transparent"
          : "border-b border-ink/15 bg-paper/95 backdrop-blur-md shadow-sm"
      }`}
    >
      <div className="mx-auto flex h-[var(--header-h)] max-w-[78rem] items-center justify-between gap-3 px-4 sm:px-8 lg:px-10">

        {/* Navbar Logo — Restored to authentic original text-earth brand color */}
        <div className="relative flex items-center">
          <Link
            href="/"
            aria-label="Vasundhara, countless tales of precious"
            className="group relative inline-flex items-center text-earth transition-colors hover:text-bark py-1"
          >
            <Lockup
              className="h-8 sm:h-10 lg:h-12 w-auto max-w-[175px] sm:max-w-[220px] lg:max-w-[300px] transition-transform duration-300 group-hover:scale-[1.01]"
              title="Vasundhara, countless tales of precious"
            />
          </Link>
        </div>

        {/* Primary Navigation & Direct Page Links */}
        <div className="hidden sm:flex sm:items-center sm:gap-5 lg:gap-8">
          <nav aria-label="Primary">
            <ul
              className={`script flex items-center gap-4 lg:gap-7 transition-colors ${
                isTransparent ? "text-leaf/90" : "text-ink/70"
              }`}
            >
              {NAV.map((item) => {
                const active = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`whitespace-nowrap transition-colors ${
                        isTransparent
                          ? `hover:text-leaf hover:underline underline-offset-4 ${active ? "text-leaf font-bold" : ""}`
                          : `hover:text-bark hover:underline underline-offset-4 ${active ? "text-ink font-bold" : ""}`
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Header Private Viewing Page Navigation */}
          <Link
            href="/private-viewing"
            className={`script group relative inline-flex items-center gap-2 px-3.5 py-2 transition-all duration-300 shadow-sm ${
              isTransparent
                ? "border border-white/30 bg-black/25 text-leaf backdrop-blur-sm hover:border-leaf hover:bg-leaf hover:text-ink"
                : "border border-earth/60 bg-leaf/90 text-bark hover:border-earth hover:bg-ink hover:text-leaf"
            }`}
          >
            <span className="tracking-widest text-[0.68rem]">Private Viewing</span>
          </Link>
        </div>

        {/* Mobile Menu & Quick Private Viewing Page Link */}
        <div className="flex items-center gap-2 sm:hidden">
          <Link
            href="/private-viewing"
            className={`script text-[0.6rem] px-2 py-1 tracking-wider ${
              isTransparent
                ? "border border-white/30 bg-black/30 text-leaf"
                : "border border-earth/60 bg-leaf text-bark"
            }`}
          >
            Private Viewing
          </Link>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="site-menu"
            className={`script flex items-center gap-1.5 transition-colors py-1.5 px-1 text-xs ${
              isTransparent ? "text-leaf hover:text-tan" : "text-ink/70 hover:text-bark"
            }`}
          >
            {open ? "Close" : "Menu"}
            <span aria-hidden="true" className="flex h-3 w-3.5 flex-col justify-between">
              <span className={`h-px w-full bg-current transition-transform ${open ? "translate-y-[5.5px] rotate-45" : ""}`} />
              <span className={`h-px w-full bg-current transition-opacity ${open ? "opacity-0" : ""}`} />
              <span className={`h-px w-full bg-current transition-transform ${open ? "-translate-y-[5.5px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <nav
        id="site-menu"
        aria-label="Primary"
        hidden={!open}
        className="border-t border-ink/15 bg-paper sm:hidden"
      >
        <ul className="script mx-auto max-w-[78rem] px-6 py-2 text-ink/75">
          {NAV.map((item) => (
            <li key={item.href} className="border-b border-ink/10 last:border-b-0">
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                className="block py-3.5 transition-colors hover:text-bark text-ink"
              >
                {item.label}
              </Link>
            </li>
          ))}
          <li className="py-4">
            <Link
              href="/private-viewing"
              onClick={() => setOpen(false)}
              className="block w-full bg-ink py-3 text-center text-leaf font-medium tracking-widest text-xs shadow-sm"
            >
              ✦ Request a Private Viewing
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}


