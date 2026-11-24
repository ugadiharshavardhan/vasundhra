import { getSiteSettings } from "@/lib/siteSettings";
import { whatsappHref } from "@/data/siteSettings";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPieceByCodeOrSlug, getPlates } from "@/lib/jewellery";
import { canOptimize } from "@/lib/imageUrl";
import { JewelleryPieceShowcase } from "@/components/JewelleryPieceShowcase";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const piece = await getPieceByCodeOrSlug(slug);
  if (!piece) {
    return { title: "Jewellery Piece | Vasundhara Diamond Roof" };
  }
  return {
    title: `${piece.title} | Vasundhara`,
    description: piece.alt || "Explore the Vasundhara Diamond Roof jewellery archive.",
  };
}

export default async function JewelleryPiecePage({ params }) {
  const { slug } = await params;
  const [piece, allPlates, settings] = await Promise.all([
    getPieceByCodeOrSlug(slug),
    getPlates(),
    getSiteSettings(),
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
  const relatedPieces = [...sameCategory, ...otherCategory].slice(0, 6);

  const whatsappMessage = encodeURIComponent(
    `Hello Vasundhara Diamond Roof, I am inquiring about the ${piece.title} (${piece.code || piece.id}).`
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
          </div>
        </div>

        {/* Piece Details Showcase (Synchronized Skeleton & Content) */}
        <JewelleryPieceShowcase piece={piece} whatsappMessage={whatsappMessage} whatsappUrl={whatsappHref(settings, decodeURIComponent(whatsappMessage))} />

        {/* ── BELOW: OTHER ITEMS IN JEWELLERY (strictly 3 per row only, decreased size, button ON image) ── */}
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

            {/* 2 items on mobile, 3 on desktop */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:gap-6">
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
                        loading="lazy"
                        decoding="async"
                        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                        unoptimized={!canOptimize(other.thumb)}
                        className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                      />
                    </Link>

                    {/* Button placed directly ON the image */}
                    <div className="absolute inset-x-1.5 bottom-1.5 sm:inset-x-2.5 sm:bottom-2.5 z-10">
                      <Link
                        href={`/jewellery/${(other.code || other.id).toLowerCase()}`}
                        className="block w-full border border-earth/70 bg-paper/95 py-1.5 px-1.5 sm:py-1.5 sm:px-2 text-center font-title text-[9px] sm:text-[11px] font-medium uppercase tracking-wider text-earth backdrop-blur-xs shadow-xs transition-all duration-300 hover:border-earth hover:bg-earth hover:text-paper"
                      >
                        View piece
                      </Link>
                    </div>
                  </div>

                  {/* Card Title below image */}
                  <div className="mt-2.5 flex flex-col">
                    <Link
                      href={`/jewellery/${(other.code || other.id).toLowerCase()}`}
                      className="font-title text-xs sm:text-sm font-medium text-ink transition-colors hover:text-earth line-clamp-1"
                    >
                      {other.title}
                    </Link>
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
