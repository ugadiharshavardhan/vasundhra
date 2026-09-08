import Link from "next/link";
import Image from "next/image";
import { GALLERY_PHOTOS } from "@/data/galleryPhotos";

/* The way in to the salon archive.

   It used to introduce the book, which has moved to the Jewellery page beside
   the traditions it illustrates; this section shows what the Gallery route
   actually holds now. Three photographs rather than one, because the point
   being made is that there are a great many of them. */
const PREVIEW_IDS = ["15", "28", "44"];

export function GalleryIntro() {
  const preview = PREVIEW_IDS.map((id) =>
    GALLERY_PHOTOS.find((photo) => photo.id === id)
  ).filter(Boolean);

  return (
    <section
      id="gallery"
      className="relative scroll-mt-[var(--header-h)] border-t border-hairline bg-paper overflow-hidden"
    >
      {/* ── Left Miniature Lily Plant ── */}
      <div className="pointer-events-none absolute left-0 bottom-8 hidden xl:block w-32 2xl:w-40 opacity-75 z-0">
        <Image
          src="/miniatures/lily-plant.webp"
          alt=""
          width={160}
          height={380}
          className="object-contain"
        />
      </div>

      {/* ── Right Miniature Peacock Perched on Flowering Branch ── */}
      <div className="pointer-events-none absolute -right-6 top-10 hidden xl:block w-48 2xl:w-60 opacity-90 z-0">
        <Image
          src="/miniatures/peacock.webp"
          alt=""
          width={280}
          height={340}
          className="object-contain"
        />
      </div>

      <div className="relative mx-auto max-w-[84rem] px-4 py-12 sm:px-8 sm:py-16 md:py-20 lg:py-28 lg:px-10 z-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="stamp text-faint">THE SALON ARCHIVE</p>
            <h2 className="mt-2.5 max-w-[18ch] text-section leading-[1.1]">
              A closer look at our world
            </h2>
            <p className="prose-line mt-3 sm:mt-4 max-w-[52ch] text-soft">
              Every piece photographed as it left the workshop —{" "}
              {GALLERY_PHOTOS.length} of them, sorted by what they are, and each
              one still there to be seen in person.
            </p>
          </div>

          <Link href="/gallery" className="rule-link script shrink-0">
            All {GALLERY_PHOTOS.length} photographs →
          </Link>
        </div>

        <ul className="mt-8 sm:mt-14 grid grid-cols-1 gap-x-6 gap-y-8 border-t border-hairline pt-8 sm:pt-12 sm:grid-cols-3 lg:mt-20 lg:gap-x-8 lg:gap-y-10">
          {preview.map((photo, idx) => (
            <li key={photo.id}>
              <Link href="/gallery" className="group block">
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-tan">
                  <Image
                    src={photo.full}
                    alt={photo.title}
                    fill
                    sizes="(min-width: 640px) 30vw, 92vw"
                    className="object-cover object-center"
                    priority={idx === 0}
                  />
                </div>
                <div className="mt-3 sm:mt-4 flex items-baseline justify-between gap-4 border-t border-hairline pt-3">
                  <span className="script text-earth transition-colors group-hover:text-bark">
                    {photo.title}
                  </span>
                  <span className="script shrink-0 text-faint">{photo.category}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
