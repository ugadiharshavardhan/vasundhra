import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPieceByCodeOrSlug, getPlates } from "@/lib/jewellery";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const piece = await getPieceByCodeOrSlug(slug);
  if (!piece) {
    return { title: "Jewellery Piece | Vasundhara Diamond Roof" };
  }
  return {
    title: `${piece.title} (${piece.code}) | Vasundhara`,
    description: `${piece.title} handcrafted in ${piece.goldQuality} ${piece.metalType} featuring ${piece.stones}. Vasundhara Diamond Roof salon archive.`,
  };
}

export default async function JewelleryPiecePage({ params }) {
  const { slug } = await params;
  const piece = await getPieceByCodeOrSlug(slug);

  if (!piece) {
    notFound();
  }

  const whatsappMessage = encodeURIComponent(
    `Hello Vasundhara Diamond Roof, I am inquiring about the ${piece.title} (${piece.code}) priced at ${piece.formattedPrice || "Price on request"}.`
  );

  return (
    <main className="min-h-screen bg-paper pt-24 sm:pt-28 pb-16 sm:pb-24">
      <div className="mx-auto max-w-[84rem] px-4 sm:px-8 lg:px-12">
        {/* Navigation Breadcrumb */}
        <div className="mb-8 flex items-center justify-between border-b border-hairline/60 pb-4">
          <Link
            href={`/jewellery?category=${piece.category}`}
            className="group flex items-center gap-2 font-title text-xs sm:text-sm font-medium uppercase tracking-widest text-soft transition-colors hover:text-earth"
          >
            <span className="transition-transform group-hover:-translate-x-1">←</span>
            <span>Back to {piece.categoryLabel} Archive</span>
          </Link>

          <div className="flex items-center gap-2 font-title text-xs uppercase tracking-wider text-earth">
            <span>{piece.categoryLabel}</span>
            <span className="text-hairline">/</span>
            <span className="figures text-faint">{piece.code}</span>
          </div>
        </div>

        {/* Piece Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* Left Column: High-Res Photo */}
          <div className="lg:col-span-6 overflow-hidden border border-hairline bg-tan/20 p-4 sm:p-8 flex items-center justify-center">
            <div className="relative aspect-[4/5] w-full max-h-[38rem] overflow-hidden">
              <Image
                src={piece.full}
                alt={piece.alt || piece.title}
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-contain"
              />
            </div>
          </div>

          {/* Right Column: Piece Specifications, Price, Inquiry */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              {/* Category & Code */}
              <div className="flex items-center gap-2">
                <span className="stamp text-xs text-earth uppercase tracking-widest">
                  {piece.categoryLabel}
                </span>
                <span className="text-hairline">·</span>
                <span className="stamp text-xs text-faint figures">
                  {piece.code}
                </span>
              </div>

              {/* Title (Futura Medium) */}
              <h1 className="mt-3 font-title text-3xl sm:text-4xl lg:text-5xl font-medium leading-[1.08] text-earth">
                {piece.title}
              </h1>

              {/* Description (Baskerville) */}
              <p className="mt-4 font-description text-sm sm:text-base text-soft leading-relaxed max-w-[55ch]">
                {piece.alt || "Fine jewellery commission from the Vasundhara salon archives, handcrafted with archival precision and precious gemstones."}
              </p>

              {/* Price Estimate Card */}
              <div className="mt-7 border border-hairline bg-leaf/40 p-5 sm:p-6 shadow-xs">
                <span className="stamp text-[11px] text-faint uppercase tracking-wider block">
                  Price Estimate
                </span>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-title text-3xl sm:text-4xl font-medium text-earth">
                    {piece.formattedPrice || "Price on request"}
                  </span>
                  {piece.formattedPrice && (
                    <span className="font-description text-xs text-faint">est.</span>
                  )}
                </div>
                <p className="mt-2 font-description text-xs text-soft">
                  Includes BIS hallmark certification, certified diamond verification, and bespoke atelier fitting.
                </p>
              </div>

              {/* Technical Specifications */}
              <div className="mt-8 border-t border-hairline pt-6">
                <h2 className="stamp text-xs uppercase tracking-widest text-ink mb-4 font-medium">
                  Technical Specifications
                </h2>
                <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-3 text-xs sm:text-sm border-b border-hairline pb-6">
                  <dt className="text-soft font-description">Metal Type</dt>
                  <dd className="text-ink font-description font-medium text-right">{piece.metalType || "Certified Gold"}</dd>

                  <dt className="text-soft font-description">Gold Purity / Karat</dt>
                  <dd className="text-ink font-description font-medium text-right">{piece.goldQuality || "22kt Gold"}</dd>

                  <dt className="text-soft font-description">Gross Weight</dt>
                  <dd className="text-ink font-description font-medium text-right">
                    {piece.grossWeightG ? `${Number(piece.grossWeightG).toFixed(2)} Grams` : "On request"}
                  </dd>

                  <dt className="text-soft font-description">Net Weight</dt>
                  <dd className="text-ink font-description font-medium text-right">
                    {piece.netWeightG ? `${Number(piece.netWeightG).toFixed(2)} Grams` : "On request"}
                  </dd>

                  <dt className="text-soft font-description">Stones & Settings</dt>
                  <dd className="text-ink font-description font-medium text-right">{piece.stones || "Precious uncut gemstones"}</dd>
                </dl>
              </div>
            </div>

            {/* CTAs */}
            <div className="mt-8 flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                href={`/private-viewing?piece=${encodeURIComponent(piece.title)}`}
                className="flex-1 bg-earth px-6 py-3.5 text-center font-title text-xs uppercase tracking-widest font-medium text-paper transition-all hover:bg-bark"
              >
                Book Private Viewing
              </Link>

              <a
                href={`https://wa.me/917675898989?text=${whatsappMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 border border-earth/60 px-6 py-3.5 font-title text-xs uppercase tracking-widest font-medium text-earth transition-all hover:bg-earth hover:text-paper"
              >
                <span>Inquire via WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
