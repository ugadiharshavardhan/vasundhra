"use client";

import Link from "next/link";
import { Lockup } from "./Logo";

const SOCIAL_LINKS = [
  {
    name: "Instagram",
    href: "https://www.instagram.com/vasundharadiamondrf/",
    icon: (
      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
      </svg>
    ),
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/VasundharaDiamondRoof",
    icon: (
      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  {
    name: "WhatsApp",
    href: "https://wa.me/919849000000?text=Hello%20Vasundhara%20Diamond%20Roof",
    icon: (
      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.297.144.35.491 1.199.534 1.286.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.087-.178.181-.077.355.101.173.449.741.964 1.2 0.662.591 1.221.774 1.394.86.173.086.275.072.376-.044.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087.159.058 1.011.477 1.184.564.173.087.289.13.332.202.043.072.043.419-.101.824z" />
        <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 1.892.525 3.662 1.438 5.176L2 22l5.01-1.397C8.423 21.464 10.155 22 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18.25c-1.637 0-3.16-.484-4.437-1.317l-.318-.207-3.037.848.845-2.973-.223-.335C3.93 14.945 3.45 13.52 3.45 12c0-4.714 3.836-8.55 8.55-8.55 4.715 0 8.55 3.836 8.55 8.55 0 4.714-3.835 8.25-8.55 8.25z" />
      </svg>
    ),
  },
];

export function SiteFooter() {
  return (
    <footer id="visit" className="bg-ink text-paper border-t border-brass/20">
      <div className="mx-auto max-w-[78rem] px-6 py-10 sm:px-10 lg:py-12">
        {/* Top Minimalist Brand & Social Row */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-paper/10">
          
          {/* Brand Mark with Countless Tales of Precious tagline */}
          <div className="text-center md:text-left">
            <Lockup
              className="h-9 sm:h-11 w-auto text-brass mx-auto md:mx-0 max-w-[220px] sm:max-w-[280px]"
              title="Vasundhara, countless tales of precious"
            />
          </div>

          {/* Social Media & WhatsApp Links (All consistent circular icons) */}
          <div className="flex items-center gap-3">
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.name}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-paper/20 text-tan transition-all duration-300 hover:border-brass hover:bg-brass hover:text-ink shadow-sm"
              >
                {social.icon}
              </a>
            ))}
          </div>
        </div>

        {/* Bottom Navigation & Copyright Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-paper/60">
          {/* Quick Links with Private Viewing Page Link */}
          <ul className="script flex flex-wrap items-center justify-center gap-5 sm:gap-6 text-[0.68rem] tracking-widest">
            <li>
              <Link
                href="/private-viewing"
                className="text-brass transition-colors hover:text-tan font-medium"
              >
                ✦ Book Private Viewing
              </Link>
            </li>
            <li>
              <Link href="/jewellery" className="hover:text-paper transition-colors">
                Jewellery
              </Link>
            </li>
            <li>
              <Link href="/our-story" className="hover:text-paper transition-colors">
                Our Story
              </Link>
            </li>
            <li>
              <Link href="/experience" className="hover:text-paper transition-colors">
                Experience
              </Link>
            </li>
            <li>
              <Link href="/gallery" className="hover:text-paper transition-colors">
                Gallery
              </Link>
            </li>
          </ul>

          {/* Copyright */}
          <p className="script text-[0.68rem] text-paper/50 tracking-wider">
            © {new Date().getFullYear()} Vasundhara Diamond Roof. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
