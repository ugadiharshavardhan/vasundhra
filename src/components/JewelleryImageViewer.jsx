"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import Image from "next/image";
import { canOptimize } from "@/lib/imageUrl";

/**
 * Luxury Jewellery Image Viewer with Amazon-style Hover Zoom.
 * Ensures consistent width/height across all pieces and edge-to-edge frame fitting
 * regardless of whether the image is oversized or small.
 */
export function JewelleryImageViewer({
  mainImage,
  alt = "Vasundhara Fine Jewellery",
  title = "Jewellery Piece",
  additionalImages = [],
  onImageReady,
}) {
  const [selectedImage, setSelectedImage] = useState(mainImage);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [imageLoaded, setImageLoaded] = useState(false);
  const containerRef = useRef(null);

  // Sync if mainImage prop changes
  useEffect(() => {
    setSelectedImage(mainImage);
  }, [mainImage]);

  // Check if image is already cached/downloaded in browser memory
  useEffect(() => {
    if (!selectedImage) return;
    if (typeof window !== "undefined") {
      const img = new window.Image();
      img.src = selectedImage;
      if (img.complete && img.naturalWidth > 0) {
        setImageLoaded(true);
        onImageReady?.();
      }
    }
  }, [selectedImage, onImageReady]);

  // Combine main image with any additional angles/views
  const allImages = [
    { src: mainImage, label: "Full View" },
    ...additionalImages.map((img, i) => ({
      src: typeof img === "string" ? img : img.src,
      label: typeof img === "object" && img.label ? img.label : `Detail View ${i + 1}`,
    })),
  ];

  // Mouse move handler for Amazon-style zoom tracking
  const handleMouseMove = useCallback((e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    // Calculate percentage coordinates (0% - 100%)
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));

    setZoomOrigin({ x, y });
  }, []);

  const handleMouseEnter = useCallback(() => {
    setIsZoomed(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsZoomed(false);
    setZoomOrigin({ x: 50, y: 50 });
  }, []);

  // Mobile / touch tap-to-zoom toggle
  const handleTouchToggle = useCallback(() => {
    setIsZoomed((prev) => !prev);
  }, []);

  return (
    <div className="flex flex-col items-center w-full">
      {/* ── UNIFORM MAIN IMAGE VIEWPORT (Exact 4/5 Aspect Ratio, Edge-to-Edge Frame Fit) ── */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleTouchToggle}
        className="group relative aspect-[4/5] w-full max-w-[34rem] overflow-hidden border border-hairline/80 bg-tan/20 shadow-xs cursor-crosshair select-none flex items-center justify-center p-0"
        aria-label="Jewellery image. Hover or tap to zoom"
      >
        {/* The Image itself with high-precision zoom transformation */}
        <div
          className="relative h-full w-full will-change-transform"
          style={{
            transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
            transform: isZoomed ? "scale(2.25)" : "scale(1)",
            transition: isZoomed
              ? "transform 0.08s ease-out"
              : "transform 0.35s cubic-bezier(0.25, 1, 0.5, 1)",
          }}
        >
          <Image
            src={selectedImage}
            alt={alt}
            fill
            priority
            sizes="(min-width: 1024px) 45vw, (min-width: 640px) 75vw, 95vw"
            unoptimized={!canOptimize(selectedImage)}
            onLoad={() => {
              setImageLoaded(true);
              onImageReady?.();
            }}
            className={`w-full h-full object-cover object-center transition-opacity duration-300 pointer-events-none ${
              imageLoaded ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>

        {/* Ambient Subtle Vignette to frame the jewel */}
        <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-hairline/30" />

        {/* Amazon-style "Hover to Zoom" indicator badge */}
        <div
          className={`pointer-events-none absolute bottom-3 right-3 flex items-center gap-1.5 border border-hairline/80 bg-paper/90 px-2.5 py-1 text-[11px] font-title uppercase tracking-widest text-soft backdrop-blur-xs shadow-xs transition-opacity duration-300 ${
            isZoomed ? "opacity-0" : "opacity-90"
          }`}
        >
          <svg
            className="h-3.5 w-3.5 text-earth"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.75}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM10.5 7.5v6m3-3h-6"
            />
          </svg>
          <span className="hidden sm:inline">Hover to zoom</span>
          <span className="sm:hidden">Tap to zoom</span>
        </div>

        {/* Visual crosshair / focus guides when zoomed */}
        {isZoomed && (
          <div
            className="pointer-events-none absolute h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border border-earth/30 bg-earth/5 shadow-inner hidden md:block"
            style={{
              left: `${zoomOrigin.x}%`,
              top: `${zoomOrigin.y}%`,
            }}
          />
        )}
      </div>

      {/* ── THUMBNAIL SELECTOR (Identical Height & Width for All) ── */}
      {allImages.length > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3 overflow-x-auto py-1">
          {allImages.map((img, idx) => {
            const isSelected = selectedImage === img.src;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setSelectedImage(img.src);
                  setImageLoaded(false);
                }}
                className={`relative aspect-[4/5] h-18 w-14 sm:h-22 sm:w-18 shrink-0 overflow-hidden border bg-tan/20 p-0 transition-all duration-200 ${
                  isSelected
                    ? "border-earth ring-1 ring-earth shadow-sm"
                    : "border-hairline opacity-75 hover:opacity-100 hover:border-earth/50"
                }`}
                aria-label={`Select ${img.label}`}
              >
                <div className="relative h-full w-full">
                  <Image
                    src={img.src}
                    alt={`${title} thumbnail ${idx + 1}`}
                    fill
                    sizes="80px"
                    unoptimized={!canOptimize(img.src)}
                    className="object-cover object-center"
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

