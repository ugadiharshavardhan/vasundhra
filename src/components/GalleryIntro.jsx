import Link from "next/link";
import Image from "next/image";

export function GalleryIntro() {
  return (
    <section id="gallery" className="bg-tan scroll-mt-[var(--header-h)] border-t border-bark/10 py-24 sm:py-28">
      <div className="mx-auto max-w-[78rem] px-6 sm:px-10">
        <div className="grid lg:grid-cols-12 lg:items-center gap-12 lg:gap-16">
          
          {/* Left Column: Editorial Description */}
          <div className="lg:col-span-6">
            <p className="script text-earth tracking-widest text-xs mb-2 uppercase">Archival Works</p>
            <h2 className="font-display text-section leading-[1.15] text-ink">
              The Archival Sketchbook
            </h2>
            <p className="mt-6 text-sm sm:text-base leading-relaxed text-ink/80">
              An illustrated collection of archival plates, botanical studies, and master drawings. Every piece is drafted by hand before any stone is set or gold is poured.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-ink/70">
              In our interactive sketchbook, you can turn pages naturally, inspect gemstone facets with an archival loupe glass, and discover how raw inspiration transforms into precious heritage.
            </p>

            <div className="mt-8">
              <Link
                href="/gallery"
                className="group inline-flex items-center gap-2.5 bg-ink px-6 py-3.5 text-leaf text-xs font-medium tracking-widest transition-all hover:bg-bark shadow-sm"
              >
                <span>Open The Interactive Sketchbook</span>
                <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1.5">⟶</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Visual Preview Plate */}
          <div className="lg:col-span-6">
            <Link
              href="/gallery"
              aria-label="Open interactive sketchbook"
              className="group relative block aspect-[16/11] w-full overflow-hidden rounded-sm border border-earth/30 bg-leaf shadow-md transition-all duration-500 hover:shadow-xl hover:border-earth"
            >
              <Image
                src="/landing-pages/meng-to-sketchbook/bg-wash.jpg"
                alt="Vasundhara Archival Sketchbook illustration plate"
                fill
                unoptimized
                className="object-cover transition-transform duration-700 group-hover:scale-105 opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/20 to-transparent" />
              
              <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between text-leaf">
                <div>
                  <span className="script text-[0.65rem] tracking-widest text-tan uppercase">Interactive Sketchbook</span>
                  <p className="font-display text-lg sm:text-xl text-leaf mt-1">Archival Plates & Master Drawings</p>
                </div>
                <span className="script text-xs bg-ink/80 px-3 py-1.5 text-tan border border-tan/30 group-hover:bg-brass group-hover:text-ink transition-colors">
                  Turn Pages ⟶
                </span>
              </div>
            </Link>
          </div>

        </div>
      </div>
    </section>
  );
}
