"use client";

/* Host for the Archival Sketchbook document.

   The book is a standalone HTML document rather than a React tree on purpose:
   the turning leaf, the loupe and the paper are one self-contained piece of
   drawing, and re-implementing it as components would buy nothing and cost
   the physics.

   It is embedded inline in the Jewellery and Wedding pages, so the frame is
   given a height rather than taking the viewport. The document caps the
   book's width by the height available to it, which is what keeps the frame
   from growing an inner scrollbar — an inner scrollbar would swallow the
   wheel and trap the page behind it.

   `group` goes into the src rather than being posted in afterwards: each page
   binds its own book, and a book that loaded the whole catalogue and then
   threw most of it away would have fetched and decoded photographs for
   fifteen plates it is never going to show.

   `frameRef` is how the index under the book reaches it: the page holds the
   element so it can post a plate into contentWindow, and so it can ask the
   layout whether the book is on screen at all before trying.

   loading is eager rather than lazy. The index can be pressed the moment the
   page is read, and a lazily-loaded frame has no contentWindow to post to
   until it scrolls into view — the first press would be swallowed. */

const SOURCE_URL = "/landing-pages/archival-sketchbook.html";

export function SketchbookFrame({
  frameRef,
  onLoad,
  group,
  className = "block h-[min(46rem,calc(100svh-var(--header-h)))] w-full border-0",
}) {
  const src = group ? `${SOURCE_URL}?group=${encodeURIComponent(group)}` : SOURCE_URL;

  return (
    <iframe
      ref={frameRef}
      onLoad={onLoad}
      className={className}
      src={src}
      title="The Vasundhara archival sketchbook"
      sandbox="allow-scripts allow-same-origin"
    />
  );
}
