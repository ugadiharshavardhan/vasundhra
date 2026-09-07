import Image from "next/image";
import { TRADITIONS } from "@/data/traditions";

function Plate({ tale }) {
  const { Cut } = tale;

  return (
    <figure className="m-0">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-tan">
        {tale.image ? (
          <Image
            src={tale.image}
            alt={tale.alt}
            fill
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="object-cover"
          />
        ) : (
          <Cut className="absolute left-1/2 top-1/2 w-[68%] -translate-x-1/2 -translate-y-1/2 text-bark/40" />
        )}
      </div>

      {!tale.image && <figcaption className="script mt-4 text-soft">{tale.cut}</figcaption>}
    </figure>
  );
}

export function Tales({ heading = "Four traditions the house works in" }) {
  return (
    <section id="tales" className="border-t border-hairline bg-paper">
      <div className="mx-auto max-w-[84rem] px-4 py-12 sm:px-8 sm:py-16 md:py-20 lg:py-28 lg:px-10">
        <h2 className="max-w-[18ch] font-display text-section leading-[1.15] text-earth">{heading}</h2>

        <div className="mt-10 space-y-12 sm:mt-16 sm:space-y-20 lg:mt-20 lg:space-y-28">
          {TRADITIONS.map((tale, index) => {
            const flip = index % 2 === 1;
            return (
              <article key={tale.name} className="grid items-center gap-6 sm:gap-10 lg:grid-cols-12 lg:gap-16">
                <div className={`lg:col-span-5 ${flip ? "lg:col-start-8" : "lg:col-start-1"}`}>
                  <Plate tale={tale} />
                </div>

                <div className={`lg:col-span-6 ${flip ? "lg:col-start-1 lg:row-start-1" : "lg:col-start-7"}`}>
                  <div className="h-px w-16 bg-earth/50" />
                  <h3 className="mt-4 sm:mt-6 text-title leading-tight">{tale.name}</h3>
                  <p className="mt-4 sm:mt-5 max-w-[52ch] leading-relaxed text-soft">{tale.body}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
