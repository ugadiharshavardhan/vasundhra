"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSiteSettings } from "./SiteSettingsProvider";

import "./HouseMusic.css";

/* The house's music, played from the header.
   ══════════════════════════════════════════════════════════════════════

   One audio element for the whole site. The header lives in the root
   layout, so it stays mounted from page to page and the music carries on
   across navigation instead of restarting on every link.

   Nothing plays until a visitor asks for it: the button is the only way
   in. Once it is on, the music pauses whenever the tab is hidden (another
   tab, a minimised window, a locked phone) and picks up where it left off
   when the tab is shown again. Closing the tab or leaving the site ends it
   with the page; `pagehide` also pauses it for the back-forward cache, so a
   page restored from history does not resume playing on its own. */

const DEFAULT_SRC = "/our-story/vasundharamusic.mp3";
const VOLUME = 0.45;
const FADE_MS = 600;

export function useHouseMusic(overrideSrc) {
  const settings = useSiteSettings();
  const currentSrc = overrideSrc || settings?.music_url || DEFAULT_SRC;
  const audioRef = useRef(null);
  const wantedRef = useRef(false);
  const fadeRef = useRef(0);
  const [on, setOn] = useState(false);
  const [playing, setPlaying] = useState(false);

  /* A short fade, so the music comes in and goes out rather than
     switching. */
  const fadeTo = useCallback((target, done) => {
    const audio = audioRef.current;
    if (!audio) return;
    cancelAnimationFrame(fadeRef.current);

    const from = audio.volume;
    const start = performance.now();
    const step = (now) => {
      // performance.now() can be a hair behind the frame's timestamp, and
      // a volume a hair outside 0 to 1 throws, so both ends are clamped
      const t = Math.min(1, Math.max(0, (now - start) / FADE_MS));
      audio.volume = Math.min(1, Math.max(0, from + (target - from) * t));
      if (t < 1) fadeRef.current = requestAnimationFrame(step);
      else done?.();
    };
    fadeRef.current = requestAnimationFrame(step);
  }, []);

  const start = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0;
    audio
      .play()
      .then(() => {
        // switched off, or the tab hidden, while the file was loading
        if (!wantedRef.current || document.hidden) audio.pause();
        else fadeTo(VOLUME);
      })
      .catch((error) => {
        // A pause() while loading aborts the play; that is ours, not a
        // refusal, and the visitor's choice stands.
        if (error?.name === "AbortError") return;
        // refused (no user gesture yet, or the file failed): show it off
        wantedRef.current = false;
        setOn(false);
      });
  }, [fadeTo]);

  useEffect(() => {
    const audio = new Audio();
    audio.src = currentSrc;
    audio.loop = true;
    audio.preload = "none";
    audio.volume = VOLUME;
    audioRef.current = audio;

    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    audio.addEventListener("playing", onPlay);
    audio.addEventListener("pause", onPause);

    // Hidden tabs pause at once: animation frames do not run there, so a
    // fade would never finish.
    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(fadeRef.current);
        audio.pause();
      } else if (wantedRef.current) {
        start();
      }
    };
    const onPageHide = () => {
      cancelAnimationFrame(fadeRef.current);
      audio.pause();
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);

    return () => {
      cancelAnimationFrame(fadeRef.current);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
      audio.removeEventListener("playing", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      audioRef.current = null;
    };
  }, [start, currentSrc]);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (wantedRef.current) {
      wantedRef.current = false;
      setOn(false);
      fadeTo(0, () => audio.pause());
    } else {
      wantedRef.current = true;
      setOn(true);
      start();
    }
  }, [fadeTo, start]);

  return { on, playing, toggle };
}

/* The button. `round` is the phone's 32px circle beside the search; the
   default is the desktop pill, set like the Search pill next to it. */
export function MusicButton({ on, playing, toggle, isHero = false, round = false }) {
  const label = on ? "Pause music" : "Play music";

  const tone = isHero
    ? "border-white/20 bg-black/25 text-paper hover:border-white/40 hover:text-white"
    : on
      ? "border-earth/45 bg-paper/60 text-earth hover:border-earth"
      : "border-hairline bg-paper/60 text-soft hover:border-earth/40 hover:text-ink";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={label}
      title={label}
      className={`flex items-center justify-center rounded-full border transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-earth ${
        round ? "h-8 w-8" : "gap-1.5 px-3 py-1.5"
      } ${tone}`}
    >
      <span aria-hidden="true" className="music-bars" data-playing={playing ? "true" : "false"}>
        <span />
        <span />
        <span />
        <span />
      </span>
      {!round && <span className="script text-xs">Music</span>}
    </button>
  );
}
