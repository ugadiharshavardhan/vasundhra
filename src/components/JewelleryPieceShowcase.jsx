"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { RequestDetailsModal } from "@/components/RequestDetailsModal";
import { JewelleryImageViewer } from "@/components/JewelleryImageViewer";

/**
 * Synchronized Jewellery Showcase:
 * Coordinates skeleton loading so both the image and the product details
 * display matching skeletons simultaneously until the high-resolution image
 * is fully downloaded and ready, ensuring zero layout shift and instantaneous feedback.
 */
export function JewelleryPieceShowcase({ piece, whatsappMessage, whatsappUrl }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [requestOpen, setRequestOpen] = useState(false);

  const handleImageReady = useCallback(() => {
    setImageLoaded(true);
  }, []);

  return (
    <div className="relative min-h-[30rem]">
      {/* ── SKELETON STATE: Only allow the content when image is downloaded ── */}
      {!imageLoaded && (
        <div
          role="status"
          aria-label="Loading jewellery piece details"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start animate-pulse"
        >
          {/* Left Column: Image Skeleton (Exact aspect-[4/5] frame) */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div className="relative aspect-[4/5] w-full max-w-[34rem] overflow-hidden border border-hairline/80 bg-tan/40 flex flex-col items-center justify-center">
              <div className="h-10 w-10 rounded-full border border-earth/40 flex items-center justify-center mb-3">
                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-earth border-t-transparent" />
              </div>
              <span className="stamp text-[10px] text-faint uppercase tracking-widest">
                Loading Masterpiece...
              </span>
            </div>
          </div>

          {/* Right Column: Content Skeleton */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div>
              {/* Category skeleton */}
              <div className="h-3 w-28 bg-hairline rounded-[2px]" />

              {/* Title skeleton */}
              <div className="mt-4 h-9 sm:h-12 w-4/5 bg-hairline rounded-[2px]" />

              {/* Description skeleton */}
              <div className="mt-4 space-y-2">
                <div className="h-3 w-full bg-hairline rounded-[2px]" />
                <div className="h-3 w-5/6 bg-hairline rounded-[2px]" />
                <div className="h-3 w-3/5 bg-hairline rounded-[2px]" />
              </div>

              {/* Atelier Assurance & Specifications skeleton (Hidden) */}
              <div className="hidden" aria-hidden="true">
                <div className="mt-7 border border-hairline bg-leaf/20 p-5 sm:p-6 space-y-3">
                  <div className="h-2.5 w-24 bg-hairline rounded-[2px]" />
                  <div className="h-5 w-48 bg-hairline rounded-[2px]" />
                  <div className="h-3 w-3/4 bg-hairline rounded-[2px]" />
                </div>

                <div className="mt-8 border-t border-hairline pt-6">
                  <div className="h-3 w-36 bg-hairline rounded-[2px] mb-4" />
                  <div className="space-y-3 border-b border-hairline pb-6">
                    {Array.from({ length: 5 }, (_, i) => (
                      <div key={i} className="flex justify-between items-center">
                        <div className="h-2.5 w-24 bg-hairline rounded-[2px]" />
                        <div className="h-2.5 w-32 bg-hairline rounded-[2px]" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* CTAs skeleton */}
            <div className="mt-8 flex flex-col sm:flex-row gap-3 pt-2">
              <div className="h-12 flex-1 bg-hairline/80 rounded-[2px]" />
              <div className="h-12 flex-1 bg-hairline/50 rounded-[2px]" />
            </div>
          </div>
        </div>
      )}

      {/* ── REAL CONTENT: Preloaded in DOM with priority, revealed ONLY when image is downloaded ── */}
      <div
        className={
          imageLoaded
            ? "animate-fadeIn grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start"
            : "pointer-events-none absolute inset-0 opacity-0 -z-50 overflow-hidden h-0"
        }
      >
        {/* Left Column: Consistent Height & Width Photo with Amazon-Style Hover Zoom */}
        <div className="lg:col-span-6 flex items-center justify-center">
          <JewelleryImageViewer
            mainImage={piece.full}
            alt={piece.alt || piece.title}
            title={piece.title}
            onImageReady={handleImageReady}
          />
        </div>

          {/* Right Column: Piece Specifications, Price, Inquiry */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              {/* Category */}
              <div className="flex items-center gap-2">
                <span className="stamp text-xs text-earth uppercase tracking-widest">
                  {piece.categoryLabel}
                </span>
              </div>

              {/* Title (Futura Medium) */}
              <h1 className="mt-3 font-title text-3xl sm:text-4xl lg:text-5xl font-medium leading-[1.08] text-earth">
                {piece.title}
              </h1>

              {/* Description (Baskerville) */}
              <p className="mt-4 font-description text-sm sm:text-base text-soft leading-relaxed max-w-[55ch]">
                {piece.alt ||
                  "Fine jewellery commission from the Vasundhara salon archives, handcrafted with archival precision and precious gemstones."}
              </p>

              {/* ── 3rd Image Part: Atelier Assurance & Specifications (Hidden per request, preserved in code) ── */}
              <div className="hidden" aria-hidden="true">
                {/* Atelier Hallmark & Craftsmanship Assurance */}
                <div className="mt-7 border border-hairline bg-leaf/40 p-5 sm:p-6 shadow-xs">
                  <span className="stamp text-[11px] text-faint uppercase tracking-wider block">
                    Atelier Assurance
                  </span>
                  <p className="mt-1 font-title text-xl sm:text-2xl font-medium text-earth">
                    Certified Fine Jewellery
                  </p>
                  <p className="mt-2 font-description text-xs text-soft">
                    Includes 100% BIS hallmark certification, certified diamond verification, and bespoke atelier fitting.
                  </p>
                </div>

                {/* Technical Specifications */}
                <div className="mt-8 border-t border-hairline pt-6">
                  <h2 className="stamp text-xs uppercase tracking-widest text-ink mb-4 font-medium">
                    Technical Specifications
                  </h2>
                  <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-3 text-xs sm:text-sm border-b border-hairline pb-6">
                    <dt className="text-soft font-description">Metal Type</dt>
                    <dd className="text-ink font-description font-medium text-right">
                      {piece.metalType || "Certified Gold"}
                    </dd>

                    <dt className="text-soft font-description">Gold Purity / Karat</dt>
                    <dd className="text-ink font-description font-medium text-right">
                      {piece.goldQuality || "22kt Gold"}
                    </dd>

                    <dt className="text-soft font-description">Gross Weight</dt>
                    <dd className="text-ink font-description font-medium text-right">
                      {piece.grossWeightG
                        ? `${Number(piece.grossWeightG).toFixed(2)} Grams`
                        : "On request"}
                    </dd>

                    <dt className="text-soft font-description">Net Weight</dt>
                    <dd className="text-ink font-description font-medium text-right">
                      {piece.netWeightG
                        ? `${Number(piece.netWeightG).toFixed(2)} Grams`
                        : "On request"}
                    </dd>

                    <dt className="text-soft font-description">Stones & Settings</dt>
                    <dd className="text-ink font-description font-medium text-right">
                      {piece.stones || "Precious uncut gemstones"}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="mt-8 flex flex-col gap-3 pt-2">
              <button type="button" onClick={() => setRequestOpen(true)} className="border border-earth/60 px-6 py-3.5 text-center font-title text-xs uppercase tracking-widest text-earth hover:bg-earth hover:text-paper">
                Request details
              </button>
              <Link
                href={`/private-viewing?piece=${encodeURIComponent(piece.title + " (" + (piece.code || piece.id) + ")")}`}
                className="flex-1 bg-earth px-6 py-3.5 text-center font-title text-xs uppercase tracking-widest font-medium text-paper transition-all hover:bg-bark"
              >
                Book an appointment
              </Link>

              <a
                href={whatsappUrl || `https://wa.me/917675898989?text=${whatsappMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 border border-earth/60 px-6 py-3.5 font-title text-xs uppercase tracking-widest font-medium text-earth transition-all hover:bg-earth hover:text-paper"
              >
                <span>WhatsApp about this piece</span>
              </a>
            </div>
          </div>
        </div>
      {requestOpen && <RequestDetailsModal plate={piece} onClose={() => setRequestOpen(false)} />}
    </div>
  );
}
