"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { canOptimize } from "@/lib/imageUrl";

const FILM = "/Intro/web/home-jewellery-540.mp4";
const POSTER = "/Intro/web/home-jewellery-poster.webp";

const REDUCED = "(prefers-reduced-motion: reduce)";

// Render the poster first and only autoplay when the browser permits motion.
const subscribeFilm = (onChange) => {
  const q = window.matchMedia(REDUCED);
  q.addEventListener("change", onChange);
  return () => q.removeEventListener("change", onChange);
};
const readAutoplay = () => !window.matchMedia(REDUCED).matches;
const readAutoplayOnServer = () => false;

export function Hero({ settings = {} }) {
  const autoplay = useSyncExternalStore(subscribeFilm, readAutoplay, readAutoplayOnServer);
  const film = settings.hero_video || FILM;
  const poster = settings.hero_poster || POSTER;
  const [hasFrame, setHasFrame] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [filmFailed, setFilmFailed] = useState(false);
  const filmRef = useRef(null);
  const playbackChoice = useRef(null);

  useEffect(() => {
    const video = filmRef.current;
    video.muted = true;
    let visible = typeof IntersectionObserver !== "function";
    const syncPlayback = () => {
      if (!visible || document.hidden || !(playbackChoice.current ?? autoplay)) {
        video.pause();
      } else if (video.paused && !video.error) {
        video.play().catch(() => {});
      }
    };
    const observer = typeof IntersectionObserver === "function" ? new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.2;
      syncPlayback();
    }, { threshold: 0.2 }) : null;
    observer?.observe(video);
    document.addEventListener("visibilitychange", syncPlayback);
    syncPlayback();
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
    };
  }, [autoplay, film]);

  function toggleFilm() {
    const video = filmRef.current;
    if (!video.paused) {
      playbackChoice.current = false;
      video.pause();
      return;
    }
    playbackChoice.current = true;
    video.play().catch(() => setPlaying(false));
  }

  return (
    <section
      id="top"
      data-no-reveal
      aria-labelledby="home-heading"
      className="home-film-hero relative isolate -mt-[var(--header-h)] flex min-h-svh items-end overflow-hidden bg-ink"
    >
      <div aria-hidden="true" className="home-film-ambient" />
      <div className="home-film-picture">
        <Image
          src={poster}
          alt="Vasundhara bridal jewellery worn with a gold sari and pink flowers"
          fill
          preload
          unoptimized={!canOptimize(poster)}
          sizes="(min-width: 960px) 54vw, 100vw"
          className="home-film-subject"
        />
        <video
          id="homepage-background-film"
          ref={filmRef}
          src={film}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          tabIndex={-1}
          onLoadedData={() => setHasFrame(true)}
          onPlay={() => setPlaying(true)}
          onPlaying={() => setHasFrame(true)}
          onPause={() => setPlaying(false)}
          onEmptied={() => { setHasFrame(false); setPlaying(false); setFilmFailed(false); }}
          onError={() => { setHasFrame(false); setPlaying(false); setFilmFailed(true); }}
          className={`home-film-subject house-hero-film absolute inset-0 h-full w-full ${hasFrame ? "opacity-100" : "opacity-0"}`}
        />
      </div>
      <div aria-hidden="true" className="home-film-wash" />

      <div className="house-hero-entrance relative mx-auto w-full max-w-[100rem] px-6 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-[calc(var(--header-h)+3rem)] sm:px-10 sm:pb-16 lg:pb-[max(4rem,9svh)] lg:pl-[9vw]">
        <span aria-hidden="true" className="hero-gold-rule" />
        <h1 id="home-heading" className="hero-title hero-title-on-film">
          <span className="hero-line"><span className="hero-line-inner">{settings.hero_title || "Precious,"}</span></span>
          <em className="hero-line"><span className="hero-line-inner">{settings.hero_subtitle || "in every sense."}</span></em>
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 sm:mt-6">
          <Link href="/jewellery" className="hero-cta salon-text-link group text-paper transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-paper">
            Discover our jewellery <span aria-hidden="true">↗</span>
          </Link>
          {!filmFailed && (
            <button type="button" className="hero-film-control" aria-controls="homepage-background-film" onClick={toggleFilm}>
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                {playing ? <path d="M6 4v8m4-8v8" /> : <path d="m6 4 6 4-6 4Z" />}
              </svg>
              {playing ? "Pause background video" : "Play background video"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
