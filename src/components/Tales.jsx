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

      {!tale.image && <figcaption className="script mt-4 text-ink/70">{tale.cut}</figcaption>}
    </figure>
  );
}

export function Tales({ heading = "Four traditions the house works in" }) {
  return (
    <section id="tales" className="bg-paper">
      <div className="mx-auto max-w-[78rem] px-6 py-24 sm:px-10 lg:py-32">
        <h2 className="max-w-[18ch] font-display text-section leading-[1.15] text-ink">{heading}</h2>

        <div className="mt-20 space-y-24 lg:mt-28 lg:space-y-36">
          {TRADITIONS.map((tale, index) => {
            const flip = index % 2 === 1;
            return (
              <article key={tale.name} className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
                <div className={`lg:col-span-5 ${flip ? "lg:col-start-8" : "lg:col-start-1"}`}>
                  <Plate tale={tale} />
                </div>

                <div className={`lg:col-span-6 ${flip ? "lg:col-start-1 lg:row-start-1" : "lg:col-start-7"}`}>
                  <div className="h-px w-16 bg-earth/50" />
                  <h3 className="mt-6 font-display text-title text-bark">{tale.name}</h3>
                  <p className="mt-5 max-w-[52ch] leading-relaxed text-ink/75">{tale.body}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
