import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPieceByCodeOrSlug, getPlates } from "@/lib/jewellery";
import { JewelleryImageViewer } from "@/components/JewelleryImageViewer";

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
  const [piece, allPlates] = await Promise.all([
    getPieceByCodeOrSlug(slug),
    getPlates(),
  ]);

  if (!piece) {
    notFound();
  }

  // Related / other jewellery pieces for the bottom section
  const sameCategory = allPlates.filter(
    (p) => p.code !== piece.code && p.category === piece.category
  );
  const otherCategory = allPlates.filter(
    (p) => p.code !== piece.code && p.category !== piece.category
  );
  const relatedPieces = [...sameCategory, ...otherCategory].slice(0, 8);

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
          {/* Left Column: Consistent Height & Width Photo with Amazon-Style Hover Zoom */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <JewelleryImageViewer
              mainImage={piece.full}
              alt={piece.alt || piece.title}
              title={piece.title}
            />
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
                {piece.alt ||
                  "Fine jewellery commission from the Vasundhara salon archives, handcrafted with archival precision and precious gemstones."}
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

        {/* ── BELOW: OTHER ITEMS IN JEWELLERY (2 per row on mobile, decreased size, button ON image) ── */}
        {relatedPieces.length > 0 && (
          <section className="mt-16 sm:mt-24 border-t border-hairline/80 pt-12 sm:pt-16">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
              <div>
                <p className="stamp text-[11px] text-faint uppercase tracking-widest">
                  From The Salon Archive
                </p>
                <h2 className="mt-1.5 font-title text-2xl sm:text-3xl font-medium text-earth">
                  Other Pieces in Jewellery
                </h2>
              </div>
              <Link
                href="/jewellery"
                className="script text-xs sm:text-sm text-earth hover:underline inline-flex items-center gap-1.5 self-start sm:self-auto"
              >
                <span>View entire archive</span>
                <span>→</span>
              </Link>
            </div>

            {/* 2 items for each row on mobile, decreased size */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
              {relatedPieces.map((other) => (
                <div key={other.code} className="group flex flex-col">
                  {/* Image container with button directly on image */}
                  <div className="relative aspect-[4/5] w-full overflow-hidden border border-hairline/70 bg-tan/20 transition-all duration-300 group-hover:border-earth/50 group-hover:shadow-sm">
                    <Link
                      href={`/jewellery/${(other.code || other.id).toLowerCase()}`}
                      className="block relative h-full w-full"
                    >
                      <Image
                        src={other.thumb}
                        alt={other.alt || other.title}
                        fill
                        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 45vw, 50vw"
                        className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                      />
                    </Link>

                    {/* Decreased size button placed directly ON the image */}
                    <div className="absolute inset-x-2 bottom-2 sm:inset-x-2.5 sm:bottom-2.5 z-10">
                      <Link
                        href={`/jewellery/${(other.code || other.id).toLowerCase()}`}
                        className="block w-full border border-earth/70 bg-paper/95 py-1 px-1.5 sm:py-1.5 sm:px-2 text-center font-title text-[9px] sm:text-[11px] font-medium uppercase tracking-wider text-earth backdrop-blur-xs shadow-xs transition-all duration-300 hover:border-earth hover:bg-earth hover:text-paper"
                      >
                        View piece
                      </Link>
                    </div>
                  </div>

                  {/* Card Title & Code below image with decreased compact font */}
                  <div className="mt-2 flex flex-col">
                    <span className="figures text-[10px] text-faint uppercase tracking-wider">
                      {other.code}
                    </span>
                    <Link
                      href={`/jewellery/${(other.code || other.id).toLowerCase()}`}
                      className="font-title text-xs sm:text-sm font-medium text-ink transition-colors hover:text-earth line-clamp-1"
                    >
                      {other.title}
                    </Link>
                    {other.formattedPrice && (
                      <span className="figures text-[11px] text-earth/90 font-medium mt-0.5 hidden sm:inline-block">
                        {other.formattedPrice}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
