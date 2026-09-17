"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/* Scroll reveal.
   ══════════════════════════════════════════════════════════════════════

   Everything below the first screen arrives once, as it is scrolled to.
   Photographs are uncovered from the top down and settle out of a slight
   zoom. Headings and paragraphs are drawn in from the top down as they
   rise, so a paragraph arrives line by line. Cards and list items rise,
   one after another when a row of them comes in together.

   It is one effect for the whole site rather than a wrapper in every
   component. It finds its targets inside [data-reveal-root], the content
   between the header and the footer set in layout.js, and drives them with
   the Web Animations API. So it never writes an attribute, a class or a
   style onto markup React owns: nothing for hydration to trip on, and
   nothing left behind once an animation ends.

   It must never hide what someone should be reading:
   - Anything on screen, or already scrolled past, when it is found is left
     exactly as it is. Only content wholly below the fold is held back, so
     nothing that has been painted blinks out and in again.
   - Reduced motion, a browser without IntersectionObserver or
     element.animate, and the admin all mean it does nothing.
   - Printing, and leaving the page, release whatever is still held.

   A subtree opts out with data-no-reveal. Marquees, dialogs, forms and the
   loading skeletons are out already. */

const BLOCKS =
  "h1, h2, h3, h4, h5, h6, p, blockquote, figcaption, li, article, figure, a, button, span, dt, dd";
const MEDIA = "img, video";
const TARGETS = `${BLOCKS}, ${MEDIA}`;

const SKIP = [
  "[data-no-reveal]",
  "dialog",
  "[role='dialog']",
  "[aria-modal='true']",
  "[aria-busy='true']",
  "form",
  ".ribbon-fade",
  ".branch-viewport",
  ".achievements-viewport",
  ".diamond-field",
].join(", ");

const TEXT = new Set([
  "H1", "H2", "H3", "H4", "H5", "H6",
  "P", "BLOCKQUOTE", "FIGCAPTION", "SPAN", "DT", "DD",
]);

/* The site's settle, and a slower in-out for anything that uncovers. */
const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";
const EASE_CURTAIN = "cubic-bezier(0.65, 0, 0.35, 1)";

/* Items that come into view together follow one another at this interval,
   top to bottom and left to right, up to a ceiling so a long row does not
   keep the last card waiting.

   The ceiling matters more than the interval. A row of four cards used to
   cost 4 x 45ms on top of the animation itself, so the last one finished a
   fifth of a second after the reader had already looked at it. Three steps
   of 28ms is still a sequence and no longer a queue. */
const STAGGER_MS = 28;
const STAGGER_STEPS = 3;

const CURTAIN = [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)" }];

/* The animations for one element, as [from, to] keyframe pairs. `opacity`
   is the element's own, so a faint decorative image returns to faint.

   These are deliberately brisk. The reveal is there to make the page arrive
   rather than appear, and past about a third of a second it stops reading as
   arrival and starts reading as waiting: a reader who has scrolled to a
   paragraph is already looking at it, and every millisecond after that is one
   they spend watching it finish. A photograph is given a little longer than
   the words, because a curtain over a large area at speed reads as a flicker,
   and its settle longer still, because that one is meant to be felt and not
   seen. Nothing here should go back above these numbers. */
function motionsFor(kind, opacity, settle) {
  switch (kind) {
    case "media":
      return [
        { frames: CURTAIN, duration: 380, easing: EASE_CURTAIN },
        ...(settle
          ? [{ frames: [{ transform: "scale(1.05)" }, { transform: "none" }], duration: 520, easing: EASE_OUT }]
          : []),
      ];
    case "text":
      return [
        {
          frames: [
            { opacity: 0, transform: "translate3d(0, 0.7rem, 0)" },
            { opacity, transform: "none" },
          ],
          duration: 320,
          easing: EASE_OUT,
        },
        { frames: CURTAIN, duration: 360, easing: EASE_CURTAIN },
      ];
    case "block":
      return [
        {
          frames: [
            { opacity: 0, transform: "translate3d(0, 1.1rem, 0)" },
            { opacity, transform: "none" },
          ],
          duration: 340,
          easing: EASE_OUT,
        },
      ];
    default:
      return [{ frames: [{ opacity: 0 }, { opacity }], duration: 300, easing: EASE_OUT }];
  }
}

/* How an element should move. Anything that already carries a transform or
   a clip of its own only fades, so the reveal never fights its layout; a
   decorative image only fades too, since uncovering a backdrop draws the eye
   to the one thing on the page meant to be quiet. */
function kindOf(el, style) {
  const ownTransform = style.transform !== "none";
  const ownClip = style.clipPath !== "none";

  if (el.matches(MEDIA)) {
    const decorative =
      el.getAttribute("alt") === "" || el.closest("[aria-hidden='true']");
    return decorative || ownTransform || ownClip ? "fade" : "media";
  }
  if (ownTransform) return "fade";
  if (TEXT.has(el.tagName) && !ownClip) return "text";
  return "block";
}

function insideClaimed(el, root, claimed) {
  for (let node = el.parentElement; node && node !== root; node = node.parentElement) {
    if (claimed.has(node)) return true;
  }
  return false;
}

export function ScrollReveal() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  useEffect(() => {
    if (isAdmin) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    if (!("IntersectionObserver" in window) || !Element.prototype.animate) return undefined;

    const root = document.querySelector("[data-reveal-root]");
    if (!root) return undefined;

    const known = new WeakSet(); // every element already looked at
    const claimed = new WeakSet(); // blocks that speak for everything inside them
    const pending = new Map(); // held back, waiting to be scrolled to

    const play = (item, delay) => {
      const { el } = item;
      let started = false;
      const start = () => {
        if (started) return;
        started = true;
        item.hold.cancel();
        for (const m of item.motions) {
          el.animate(m.frames, {
            duration: m.duration,
            easing: m.easing,
            delay,
            fill: "backwards",
          });
        }
      };

      /* A photograph is not uncovered before it has arrived — the curtain
         would open on an empty box. It waits for the load, briefly, and the
         wait is capped because a slow photograph must not hold its own frame
         off the page indefinitely: past the cap the curtain opens anyway and
         the picture paints into it. The cap is shorter than the animations
         are, so the wait can never be the longest part of a reveal. */
      if (el.tagName === "IMG" && !el.complete) {
        el.addEventListener("load", start, { once: true });
        el.addEventListener("error", start, { once: true });
        window.setTimeout(start, 350);
      } else {
        start();
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        const due = [];
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const item = pending.get(entry.target);
          if (!item) continue;
          io.unobserve(entry.target);
          pending.delete(entry.target);
          due.push([entry.boundingClientRect, item]);
        }
        due.sort(([a], [b]) => a.top - b.top || a.left - b.left);
        due.forEach(([, item], i) => play(item, Math.min(i, STAGGER_STEPS) * STAGGER_MS));
      },
      { rootMargin: "0px 0px -4% 0px" }
    );

    /* Look through `scope` for anything to hold back. All the reading is
       done before any animation is created, so the page lays out once. */
    const scan = (scope) => {
      const nodes =
        scope === root
          ? root.querySelectorAll(TARGETS)
          : [scope, ...scope.querySelectorAll(TARGETS)].filter((n) => n.matches(TARGETS));
      const fold = window.innerHeight;
      const found = [];

      for (const el of nodes) {
        if (known.has(el)) continue;
        known.add(el);
        if (el.closest(SKIP)) continue;

        const media = el.matches(MEDIA);
        if (!media && insideClaimed(el, root, claimed)) continue;

        const style = getComputedStyle(el);
        const tag = el.tagName;
        if ((tag === "A" || tag === "BUTTON" || tag === "SPAN") && style.display === "inline") continue;
        if (tag === "SPAN" && el.firstElementChild) continue;

        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        if (!media) claimed.add(el);

        if (rect.top < fold) continue; // on screen, or already scrolled past
        if (media && (rect.width < 48 || rect.height < 48)) continue;
        if (style.position === "fixed" || style.position === "sticky") continue;
        if (style.animationName !== "none") continue;

        const opacity = parseFloat(style.opacity);
        if (!(opacity > 0)) continue;

        const kind = kindOf(el, style);
        /* The settle zooms past the edges for a moment; only where the frame
           around the photograph crops it. */
        const frame = el.parentElement && getComputedStyle(el.parentElement).overflow;
        const settle = kind === "media" && (frame === "hidden" || frame === "clip");
        found.push({ el, motions: motionsFor(kind, opacity, settle) });
      }

      /* Held with opacity alone, never in the pose a motion starts from.
         The observer measures what is actually drawn: an element clipped to
         nothing, or zoomed and nudged past the edge of a frame that crops
         it, never counts as on screen and would stay hidden for good.
         Opacity is the one thing it ignores. */
      for (const item of found) {
        item.hold = item.el.animate([{ opacity: 0 }, { opacity: 0 }], {
          duration: 1,
          fill: "forwards",
        });
        pending.set(item.el, item);
        io.observe(item.el);
      }
    };

    const release = () => {
      for (const [el, item] of pending) {
        item.hold.cancel();
        io.unobserve(el);
      }
      pending.clear();
    };

    /* New content — the next page after a navigation, a filtered grid, a
       page of news — is looked at on the frame after it lands, by which
       point the router has scrolled to where the reader will be. */
    let queued = [];
    let frame = 0;
    const mo = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node.nodeType === 1) queued.push(node);
        }
      }
      if (queued.length && !frame) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          const batch = queued;
          queued = [];
          for (const node of batch) if (node.isConnected) scan(node);
        });
      }
    });

    const first = requestAnimationFrame(() => scan(root));
    mo.observe(root, { childList: true, subtree: true });
    window.addEventListener("beforeprint", release);

    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(frame);
      mo.disconnect();
      io.disconnect();
      window.removeEventListener("beforeprint", release);
      release();
    };
  }, [isAdmin]);

  return null;
}
