"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

export function Hero() {
  const videoRef = useRef(null);

  // Guarantee autoplay across all browsers (Chrome, Safari, Edge, Firefox)
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Browser autoplay policy blocked video; start on first user interaction
        const handleInteraction = () => {
          if (videoRef.current) {
            videoRef.current.play().catch(() => {});
          }
          window.removeEventListener("click", handleInteraction);
          window.removeEventListener("touchstart", handleInteraction);
        };
        window.addEventListener("click", handleInteraction, { once: true });
        window.addEventListener("touchstart", handleInteraction, { once: true });
      });
    }
  }, []);

  return (
    <section
      id="top"
      aria-label="Vasundhara Maison Introduction"
      className="relative isolate overflow-hidden min-h-[85vh] sm:min-h-[90vh] lg:min-h-[94vh] flex items-center -mt-[var(--header-h)] pt-[var(--header-h)]"
    >
      {/* Background Autoplay Video — Crystal Clear, 100% Brightness & Zero Shadows */}
      <div className="absolute inset-0 -z-10 overflow-hidden bg-black">
        <video
          ref={videoRef}
          src="/Intro/vasundharaintro.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="h-full w-full object-cover object-center"
        />
      </div>

      {/* Editorial Hero Content — Clean, Minimal, Van Cleef & Arpels Luxury Aesthetic */}
      <div className="relative mx-auto w-full max-w-[78rem] px-6 sm:px-10 lg:px-12 py-16 lg:py-24">
        <div className="max-w-2xl text-left">
          {/* Stately Editorial Headline */}
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-leaf tracking-tight leading-[1.12] drop-shadow-md">
            A new light on timeless heritage
          </h1>

          {/* Van Cleef & Arpels Underlined Text Link */}
          <div className="mt-8">
            <Link
              href="/jewellery"
              className="group inline-flex items-center gap-2.5 pb-1 border-b border-leaf/80 text-xs sm:text-sm text-leaf tracking-[0.2em] uppercase font-medium hover:border-tan hover:text-tan transition-all"
            >
              <span>Explore The Collections</span>
              <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1.5">⟶</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
