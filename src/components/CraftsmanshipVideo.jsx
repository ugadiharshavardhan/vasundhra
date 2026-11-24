"use client";

import { useEffect, useRef, useState } from "react";
import { filmSrc } from "@/lib/filmSrc";

export function CraftsmanshipVideo({
  src = "/our-story/web/video-720.mp4",
  poster = "/photos/Vasundhara1544 1 1.jpg",
  label = "Master karigars at work in the Vasundhara jewellery atelier",
  className = "",
}) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [hasStarted, setHasStarted] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    video.muted = true;
    video.defaultMuted = true;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let inView = false;

    const sync = () => {
      if (inView && !document.hidden && !reduceMotion) {
        if (!video.getAttribute("src")) {
          video.src = filmSrc(src);
        }
        video
          .play()
          .then(() => {
            setIsPlaying(true);
            setHasStarted(true);
          })
          .catch(() => {
            setIsPlaying(false);
          });
      } else if (!video.paused) {
        video.pause();
        setIsPlaying(false);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        sync();
      },
      { rootMargin: "250px 0px" }
    );
    observer.observe(video);
    document.addEventListener("visibilitychange", sync);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, [src]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (!video.getAttribute("src")) {
      video.src = filmSrc(src);
    }

    if (video.paused) {
      video
        .play()
        .then(() => {
          setIsPlaying(true);
          setHasStarted(true);
        })
        .catch(() => {});
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = (e) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-gold/40 bg-earth/10 shadow-[0_12px_44px_rgba(26,20,16,0.18)] ${className}`}
      onClick={togglePlay}
    >
      {/* Corner Filigree Brackets */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-3 z-20 h-5 w-5 border-l-2 border-t-2 border-gold/70"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-3 z-20 h-5 w-5 border-r-2 border-t-2 border-gold/70"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 left-3 z-20 h-5 w-5 border-b-2 border-l-2 border-gold/70"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 right-3 z-20 h-5 w-5 border-b-2 border-r-2 border-gold/70"
      />

      {/* Video Element */}
      <video
        ref={videoRef}
        poster={poster}
        loop
        muted
        playsInline
        preload="metadata"
        aria-label={label}
        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      {/* Subtle bottom gradient for control contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/40 to-transparent"
      />

      {/* Bottom Controls */}
      <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-end p-4 sm:p-5">
        <div className="flex items-center gap-2">
          {/* Mute/Unmute */}
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? "Unmute video" : "Mute video"}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 bg-earth/80 text-gold transition-all duration-300 hover:border-gold hover:bg-gold hover:text-earth"
          >
            {isMuted ? (
              <svg className="h-4 w-4 fill-none stroke-current stroke-2" viewBox="0 0 24 24">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            ) : (
              <svg className="h-4 w-4 fill-none stroke-current stroke-2" viewBox="0 0 24 24">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
            )}
          </button>

          {/* Play/Pause Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              togglePlay();
            }}
            aria-label={isPlaying ? "Pause craftsmanship film" : "Play craftsmanship film"}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/60 bg-gold text-earth shadow-lg transition-transform duration-300 hover:scale-105 active:scale-95"
          >
            {isPlaying ? (
              <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            ) : (
              <svg className="ml-0.5 h-4 w-4 fill-current" viewBox="0 0 24 24">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
