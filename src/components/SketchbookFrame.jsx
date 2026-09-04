"use client";

/* Host for the Vasundhara Archival Sketchbook document.
   Renders the standalone interactive 3D turning-page book with magnifier loupe
   and page turning controls. */

const SOURCE_URL = "/landing-pages/meng-to-sketchbook.html";

export function SketchbookFrame({ className = "block h-[calc(100dvh-var(--header-h))] w-full border-0" }) {
  return (
    <iframe
      className={className}
      src={SOURCE_URL}
      title="Vasundhara Archival Sketchbook"
      sandbox="allow-scripts allow-same-origin"
      loading="eager"
    />
  );
}
