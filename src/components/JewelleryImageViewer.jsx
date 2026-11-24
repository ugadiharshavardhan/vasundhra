"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { canOptimize } from "@/lib/imageUrl";

export function JewelleryImageViewer({
  mainImage,
  alt = "Vasundhara Fine Jewellery",
  title = "Jewellery Piece",
  additionalImages = [],
  onImageReady,
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const frameRef = useRef(null);
  const images = [
    { src: mainImage, label: "Full view" },
    ...additionalImages.map((image, index) => ({
      src: typeof image === "string" ? image : image.src,
      label: image.label || `Detail view ${index + 1}`,
    })),
  ];
  const selectedImage = (images[selectedIndex] || images[0]).src;
  const controlStyle = "grid size-11 place-items-center text-earth transition-colors hover:bg-gold/20 focus-visible:outline-2 focus-visible:outline-earth disabled:opacity-30 disabled:cursor-default";

  function track(event) {
    if (zoom === 1 || !frameRef.current) return;
    const box = frameRef.current.getBoundingClientRect();
    setOrigin({
      x: Math.max(0, Math.min(100, ((event.clientX - box.left) / box.width) * 100)),
      y: Math.max(0, Math.min(100, ((event.clientY - box.top) / box.height) * 100)),
    });
  }

  function reset() {
    setZoom(1);
    setOrigin({ x: 50, y: 50 });
  }

  return (
    <div className="flex w-full flex-col items-center">
      <div
        ref={frameRef}
        onPointerMove={track}
        onPointerDown={track}
        className="relative aspect-[4/5] w-full max-w-[34rem] lg:max-w-[min(34rem,calc(80svh-16rem))] overflow-hidden border border-hairline/80 bg-tan/20"
        style={{ touchAction: zoom > 1 ? "none" : "pan-y" }}
      >
        <div
          className="relative h-full w-full motion-safe:transition-transform motion-safe:duration-150"
          style={{ transform: `scale(${zoom})`, transformOrigin: `${origin.x}% ${origin.y}%` }}
        >
          <Image
            key={selectedImage}
            src={selectedImage}
            alt={alt}
            fill
            preload
            sizes="(min-width: 1024px) 45vw, 95vw"
            unoptimized={!canOptimize(selectedImage)}
            onLoad={onImageReady}
            onError={onImageReady}
            className="pointer-events-none object-contain"
          />
        </div>
        <div onPointerMove={(event) => event.stopPropagation()} onPointerDown={(event) => event.stopPropagation()} role="group" aria-label="Photo zoom controls" className="absolute bottom-3 right-3 flex items-center divide-x divide-earth/15 rounded-full border border-earth/30 bg-paper/95 px-1 shadow-sm">
          <button type="button" className={controlStyle} aria-label="Zoom out" onClick={() => setZoom((value) => Math.max(1, value - 0.5))} disabled={zoom === 1}>
            <Minus aria-hidden="true" size={17} />
          </button>
          <output aria-live="polite" aria-label="Photo zoom level" className="min-w-12 px-2 text-center text-xs text-earth">{Math.round(zoom * 100)}%</output>
          <button type="button" className={controlStyle} aria-label="Zoom in" onClick={() => setZoom((value) => Math.min(3, value + 0.5))} disabled={zoom === 3}>
            <Plus aria-hidden="true" size={17} />
          </button>
          <button type="button" className={controlStyle} aria-label="Reset zoom" onClick={reset} disabled={zoom === 1}>
            <RotateCcw aria-hidden="true" size={16} />
          </button>
        </div>
      </div>
      {images.length > 1 && (
        <div className="mt-4 flex max-w-full gap-3 overflow-x-auto py-1">
          {images.map((image, index) => (
            <button
              key={image.src}
              type="button"
              aria-label={`Select ${image.label}`}
              aria-pressed={selectedIndex === index}
              onClick={() => { setSelectedIndex(index); reset(); }}
              className={`relative h-20 w-16 shrink-0 border ${selectedIndex === index ? "border-earth ring-1 ring-earth" : "border-hairline"}`}
            >
              <Image src={image.src} alt={`${title}, ${image.label}`} fill sizes="64px" className="object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
