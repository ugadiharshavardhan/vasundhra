import Image from "next/image";
import Link from "next/link";

const COLLECTIONS_PIECES = [
  {
    title: "Polki & Emerald Bridal Set",
    image: "/photos/web/full/VD_12.03.25_96666.webp",
  },
  {
    title: "Vasundhara Signature Bridal Set",
    image: "/photos/web/full/VD_12.03.25_96696.webp",
  },
  {
    title: "Kundan Meena Masterpiece Choker",
    image: "/photos/web/full/VD_12.03.25_96736.webp",
  },
  {
    title: "South Sea Pearl Drop Chandbaalis",
    image: "/photos/web/full/VD_12.03.25_96762.webp",
  },
  {
    title: "Navratna Arch-royale Diamond Kada",
    image: "/photos/web/full/VD_12.03.25_96819.webp",
  },
  {
    title: "Bridal Anushka Polki with Diamonds",
    image: "/photos/web/full/VD_12.03.25_96842.webp",
  },
  {
    title: "Diamond Statement Necklace",
    image: "/photos/web/full/VD_12.03.25_96953.webp",
  },
  {
    title: "Royal Peacock Polki Brooch",
    image: "/photos/web/full/VD_12.03.25_97059.webp",
  },
  {
    title: "Rosa-flos Solitaire Diamond Necklace",
    image: "/photos/web/full/VD_12.03.25_97102.webp",
  },
  {
    title: "Heirloom Emerald Mango Jhumkas",
    image: "/photos/web/full/VD_12.03.25_97126.webp",
  },
  {
    title: "Grand Royal Wedding Set",
    image: "/photos/web/full/VD_12.03.25_97137.webp",
  },
  {
    title: "Masterpiece Rose Cut Diamond Ring",
    image: "/photos/web/full/VD_12.03.25_97147.webp",
  },
];

export function CollectionsGrid() {
  return (
    <section
      id="collections"
      aria-labelledby="collections-heading"
      className="relative overflow-hidden border-t border-hairline bg-paper py-14 sm:py-20 lg:py-24"
    >
      {/* ── Side Miniature Floral Plants (from Indian Mughal miniature paintings) ── */}
      <div className="pointer-events-none absolute left-0 bottom-10 hidden xl:block w-32 2xl:w-40 opacity-75 z-0">
        <Image
          src="/miniatures/lily-plant.webp"
          alt=""
          width={160}
          height={380}
          className="object-contain"
        />
      </div>

      <div className="pointer-events-none absolute right-0 bottom-10 hidden xl:block w-32 2xl:w-40 opacity-75 z-0 scale-x-[-1]">
        <Image
          src="/miniatures/lily-plant.webp"
          alt=""
          width={160}
          height={380}
          className="object-contain"
        />
      </div>

      <div className="relative mx-auto max-w-[86rem] px-4 sm:px-8 lg:px-10 z-10">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="stamp flex items-center justify-center gap-3 text-faint">
            <span className="h-px w-8 bg-earth/40" />
            <span>OUR COLLECTIONS</span>
            <span className="h-px w-8 bg-earth/40" />
          </p>

          <h2
            id="collections-heading"
            className="mt-3 font-display text-section leading-tight text-earth"
          >
            Stories, Worn Beautifully
          </h2>

          <p className="prose-line mx-auto mt-3 max-w-[54ch] text-xs sm:text-sm text-soft">
            From heirloom bridal sets to contemporary treasures, each creation
            carries forward a legacy of artistry.
          </p>
        </div>

        {/* 12-Card Grid: 6 cols on lg, 3 cols on sm/md, 2 cols on mobile */}
        <div className="mt-10 sm:mt-14 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6 lg:gap-4">
          {COLLECTIONS_PIECES.map((piece, idx) => (
            <Link
              key={piece.title}
              href="/jewellery"
              className="group block border border-hairline/80 bg-leaf/40 p-2 sm:p-2.5 transition-all duration-300 hover:border-earth/60 hover:bg-leaf hover:shadow-md"
            >
              <div className="relative aspect-square w-full overflow-hidden bg-tan border border-hairline/40">
                <Image
                  src={piece.image}
                  alt={piece.title}
                  fill
                  sizes="(min-width: 1024px) 15vw, (min-width: 640px) 30vw, 45vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  priority={idx < 4}
                />
              </div>

              <div className="mt-2.5 px-0.5 text-center">
                <h3 className="line-clamp-1 font-serif text-[0.72rem] sm:text-xs text-ink/90 transition-colors group-hover:text-earth">
                  {piece.title}
                </h3>
              </div>
            </Link>
          ))}
        </div>

        {/* CTA Button */}
        <div className="mt-10 sm:mt-14 text-center">
          <Link
            href="/jewellery"
            className="inline-flex items-center gap-2 border border-earth/60 bg-paper/90 px-6 py-2.5 text-xs tracking-wider uppercase text-earth transition-all duration-300 hover:border-earth hover:bg-earth hover:text-paper shadow-xs"
          >
            <span>View the entire collection</span>
            <span className="font-mono text-sm leading-none">+</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
