import { Tales } from "@/components/Tales";
import { FacetRule } from "@/components/Ornaments";

export const metadata = {
  title: "Jewellery",
  description:
    "Heirloom settings, kundan and polki, step-cut court stones and tribal silverwork — the four traditions the house works in.",
};

export default function JewelleryPage() {
  return (
    <main>
      <section className="bg-paper">
        <div className="mx-auto max-w-[78rem] px-6 pb-4 pt-20 sm:px-10 lg:pt-28">
          <h1 className="max-w-[16ch] font-display text-display leading-[0.98] text-ink">Jewellery</h1>
          <p className="mt-10 max-w-[54ch] text-lede leading-relaxed text-ink/75">
            Every piece the house makes belongs to one of four traditions. They
            differ in how the stone is cut, how it is held, and what the metal is
            asked to do.
          </p>
          <FacetRule className="mt-16 max-w-[22rem] text-earth/50" />
        </div>
      </section>

      <Tales heading="The four traditions" />
    </main>
  );
}
