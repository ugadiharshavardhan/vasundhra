"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const REVEALS = ".house-words, [data-house-reveal='heading'], [data-house-reveal='film'], [data-house-reveal='exhibition'], .house-heritage-frame, [data-house-milestone]";
const EASE_OUT = "cubic-bezier(.16, 1, .3, 1)";

export function HouseMotion() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname?.startsWith("/admin") || !Element.prototype.animate || !window.IntersectionObserver) return;

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const desktop = window.matchMedia("(min-width: 960px) and (hover: hover)");
    const animations = new Set();
    let intersections;
    let additions;

    // React can still be hydrating streamed sections when this effect starts.
    // Browser animations affect paint without writing style or data attributes.
    function animate(element, frames, timing) {
      const animation = element.animate(frames, timing);
      animations.add(animation);
      animation.onfinish = () => animations.delete(animation);
    }

    function reveal(element) {
      const duration = desktop.matches ? 1150 : 700;
      const rise = (target, translateY, opacity, delay = 0, length = duration) => {
        animate(target, { transform: [`translateY(${translateY})`, "translateY(0)"], opacity: [opacity, 1] }, {
          duration: length, delay, easing: EASE_OUT, fill: "backwards",
        });
      };

      if (element.matches(".house-words")) {
        element.querySelectorAll("[data-house-word]").forEach((word, index) => {
          rise(word, "112%", 0, index * (desktop.matches ? 65 : 35), desktop.matches ? 1050 : 650);
        });
      } else if (element.matches("[data-house-reveal='heading']")) {
        element.querySelectorAll(":scope > p, :scope > a").forEach((line, index) => rise(line, "16px", 0, index * 90));
      } else if (element.matches(".house-heritage-frame")) {
        rise(element, "24px", 0.4, 0, 1400);
        if ("pseudoElement" in KeyframeEffect.prototype) {
          animate(element, { transform: ["scale(.97)", "scale(.985)"], opacity: [0, 0.45] }, {
            pseudoElement: "::after", duration: 1600, easing: EASE_OUT,
          });
        }
      } else if (element.matches("[data-house-milestone]")) {
        rise(element, "20px", 0.2);
      } else {
        const order = Number(element.style.getPropertyValue("--house-order")) || 0;
        rise(element, desktop.matches ? "38px" : "18px", 0.2, order * 100);
        const trace = element.querySelector(".house-arch-trace");
        if (trace) {
          animate(trace, [
            { opacity: 0, strokeDashoffset: "0.32" },
            { opacity: 1, strokeDashoffset: "-0.05", offset: 0.28 },
            { opacity: 1, strokeDashoffset: "-0.58", offset: 0.68 },
            { opacity: 0, strokeDashoffset: "-1" },
          ], { duration: 1700, delay: order * 135 + 150, easing: "ease-in-out" });
        }
      }
    }

    function stop() {
      intersections?.disconnect();
      additions?.disconnect();
      animations.forEach((animation) => animation.cancel());
      animations.clear();
    }

    function start() {
      stop();
      if (!motion.matches) return;

      intersections = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting || !entry.target.isConnected) continue;
          intersections.unobserve(entry.target);
          reveal(entry.target);
        }
      }, { rootMargin: "0px 0px -9% 0px" });

      const registered = new WeakSet();

      function register(element) {
        if (registered.has(element) || !element.isConnected) return;
        registered.add(element);
        intersections.observe(element);
      }

      document.querySelectorAll(REVEALS).forEach(register);
      additions = new MutationObserver((records) => {
        for (const record of records) {
          for (const node of record.addedNodes) {
            if (!(node instanceof Element)) continue;
            if (node.matches(REVEALS)) register(node);
            node.querySelectorAll(REVEALS).forEach(register);
          }
        }
      });
      additions.observe(document.body, { childList: true, subtree: true });
    }

    start();
    motion.addEventListener("change", start);
    desktop.addEventListener("change", start);
    return () => {
      stop();
      motion.removeEventListener("change", start);
      desktop.removeEventListener("change", start);
    };
  }, [pathname]);

  return null;
}
