import Image from "next/image";
import Link from "next/link";
import { TRADITIONS } from "@/data/traditions";

/* The home page's short account of the four traditions. Deliberately not the
   Jewellery page's layout at smaller scale: this one is a single row that
   names them and hands the reader on, rather than a second telling.

   The four used to sit in filled tan squares behind a schematic drawing of a
   cut. They carry the salon's own photographs now, on bare paper — there is
   no panel colour on the page at all, and the pictures do the work the tinted
   box was standing in for. */
export function TraditionsStrip() {
  return (
    <section
      id="jewellery"
      className="scroll-mt-[var(--header-h)] border-t border-hairline bg-paper"
    >
      <div className="mx-auto max-w-[84rem] px-6 py-20 sm:px-10 lg:py-28">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="max-w-[18ch] text-section leading-[1.1]">
              Four traditions the house works in
            </h2>
            <p className="mt-5 max-w-[52ch] prose-line text-soft">
              They differ in how the stone is cut, how it is held, and what the
              metal is asked to do.
            </p>
          </div>

          <Link href="/jewellery" className="rule-link script shrink-0">
            All four traditions
          </Link>
        </div>

        <ul className="mt-14 grid grid-cols-2 gap-x-6 gap-y-12 lg:mt-20 lg:grid-cols-4 lg:gap-x-10">
          {TRADITIONS.map(({ name, cut, alt, image, Cut }) => (
            <li key={name}>
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-tan">
                {image ? (
                  <Image
                    src={image}
                    alt={alt}
                    fill
                    sizes="(min-width: 1024px) 22vw, 45vw"
                    className="object-cover"
                  />
                ) : (
                  <Cut className="absolute left-1/2 top-1/2 w-[58%] -translate-x-1/2 -translate-y-1/2 text-earth/45" />
                )}
              </div>
              <h3 className="mt-5 text-title leading-none">{name}</h3>
              <p className="script mt-2 text-faint">{cut}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
