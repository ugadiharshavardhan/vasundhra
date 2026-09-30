"use client";

import { useEffect, useState, useRef } from "react";
import { Crest } from "./Logo";

/**
 * InitialVideoLoader
 *
 * Implements a minimalist luxury brand loading experience:
 * 1. Royal Vasundhara Crest logo centered above the text.
 * 2. Authentic brand name "VASUNDHARA" typing out letter by letter with a sleek cursor.
 * 3. Typography set strictly in Futura Medium and the signature navbar title earth color (#9a6a3e).
 * 4. All spinners, progress bars, and background watermark images removed.
 *
 * Runs on initial browser load / tab reload and smoothly cross-fades out into the website.
 */
export function InitialVideoLoader() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);
  const [typedText, setTypedText] = useState("");
  const [isTypingComplete, setIsTypingComplete] = useState(false);
  const finishedRef = useRef(false);

  const FULL_TEXT = "VASUNDHARA";

  useEffect(() => {
    let charIndex = 0;
    let typingInterval;
    let finishTimeout;
    let removeTimeout;

    const finish = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setTypedText(FULL_TEXT);
      setIsTypingComplete(true);
      setFading(true);
      removeTimeout = setTimeout(() => {
        setVisible(false);
      }, 600);
    };

    // Smooth typing sequence with natural cadence
    const startDelay = setTimeout(() => {
      typingInterval = setInterval(() => {
        charIndex++;
        setTypedText(FULL_TEXT.slice(0, charIndex));

        if (charIndex >= FULL_TEXT.length) {
          clearInterval(typingInterval);
          setIsTypingComplete(true);
          // Hold on the fully typed title for 500ms before smooth fade-out
          finishTimeout = setTimeout(() => {
            finish();
          }, 500);
        }
      }, 90); // 90ms per character: crisp, fast, and legible
    }, 200);

    // Safety fallback: ensure loader never blocks user longer than 2.4s
    const safetyTimer = setTimeout(() => {
      finish();
    }, 2400);

    // Allow user to click or press Escape/Space/Enter to enter immediately
    const handleKeyDown = (e) => {
      if (e.key === "Escape" || e.key === " " || e.key === "Enter") {
        finish();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      clearTimeout(startDelay);
      clearInterval(typingInterval);
      clearTimeout(finishTimeout);
      clearTimeout(removeTimeout);
      clearTimeout(safetyTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  if (!visible) return null;

  return (
    <aside
      id="site-initial-loader"
      aria-label="Loading Vasundhara"
      aria-live="polite"
      onClick={() => {
        if (!finishedRef.current) {
          finishedRef.current = true;
          setTypedText(FULL_TEXT);
          setIsTypingComplete(true);
          setFading(true);
          setTimeout(() => setVisible(false), 600);
        }
      }}
      className={`fixed inset-0 z-[999999] flex flex-col items-center justify-center select-none transition-all duration-600 ease-out cursor-pointer ${
        fading
          ? "opacity-0 scale-[1.015] pointer-events-none filter blur-[1px]"
          : "opacity-100 scale-100"
      }`}
      style={{
        background:
          "radial-gradient(ellipse at 50% 48%, #faf4e8 0%, #eddcc1 65%, #dfceb4 100%)",
      }}
    >
      {/* Subtle luxury ambient texture overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.035]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(43, 39, 33, 0.8) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Main Content Column */}
      <div className="relative z-10 flex flex-col items-center justify-center px-6 max-w-lg w-full text-center">
        {/* ── 1. Authentic Brand Crest Logo ABOVE Text ── */}
        <div className="flex items-center justify-center mb-5 sm:mb-6 md:mb-7 loader-logo-reveal">
          <Crest className="h-14 sm:h-16 md:h-20 w-auto text-earth" />
        </div>

        {/* ── 2. Brand Name with Typing Animation in Futura Medium & Navbar Earth Color ── */}
        <div className="relative flex items-center justify-center w-full min-h-[3rem] sm:min-h-[3.5rem] md:min-h-[4rem]">
          <h1
            className={`font-futura-medium text-3xl sm:text-4xl md:text-5xl lg:text-[3.25rem] font-medium tracking-[0.28em] sm:tracking-[0.32em] uppercase select-none flex items-center justify-center text-earth ${
              isTypingComplete ? "loader-shimmer-earth" : ""
            }`}
            style={{
              fontFamily:
                '"Futura Medium", "Futura House", var(--font-futura), sans-serif',
              color: "var(--color-earth, #9a6a3e)",
            }}
          >
            {/* Typed text with optical center padding matching tracking */}
            <span className="inline-block pl-[0.28em] sm:pl-[0.32em]">
              {typedText}
            </span>
          </h1>
        </div>
      </div>

      {/* Subtle skip prompt at bottom */}
      <div className="absolute bottom-6 sm:bottom-8 text-[9px] sm:text-[10px] tracking-[0.25em] uppercase text-earth/50 font-futura-medium transition-opacity hover:opacity-90">
        Click anywhere to skip
      </div>
    </aside>
  );
}

// Named alias export for flexibility
export { InitialVideoLoader as InitialLoader };
