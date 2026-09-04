import { FacetRule } from "@/components/Ornaments";

export const metadata = {
  title: "News",
  description: "Notes from the workshop and the showroom.",
};

/* Entries go here. Each one needs { slug, title, date (ISO), summary }.
   The list is deliberately empty: inventing news for a real business would
   put fabricated announcements on the record under the house's name. Give me
   the real entries and this page fills itself in. */
const ENTRIES = [];

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

export default function NewsPage() {
  return (
    <main>
      <section className="bg-paper">
        <div className="mx-auto max-w-[78rem] px-6 pb-4 pt-20 sm:px-10 lg:pt-28">
          <h1 className="max-w-[16ch] font-display text-display leading-[0.98] text-ink">News</h1>
          <p className="mt-10 max-w-[54ch] text-lede leading-relaxed text-ink/75">
            Notes from the workshop and the showroom — new work, exhibitions, and
            the occasional piece worth writing about on its own.
          </p>
          <FacetRule className="mt-16 max-w-[22rem] text-earth/50" />
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-[78rem] px-6 pb-24 sm:px-10 lg:pb-32">
          {ENTRIES.length === 0 ? (
            <div className="max-w-[46ch] border-l border-earth/40 pl-6">
              <h2 className="font-display text-title text-bark">Nothing published yet</h2>
              <p className="mt-4 leading-relaxed text-ink/75">
                The first notes are being written. In the meantime, the work
                itself is on the jewellery and gallery pages.
              </p>
            </div>
          ) : (
            <ol className="divide-y divide-ink/15 border-y border-ink/15">
              {ENTRIES.map((entry) => (
                <li key={entry.slug} className="grid gap-3 py-10 lg:grid-cols-12 lg:gap-10">
                  <p className="script text-ink/70 lg:col-span-3">{formatDate(entry.date)}</p>
                  <div className="lg:col-span-9">
                    <h2 className="font-display text-title text-bark">{entry.title}</h2>
                    <p className="mt-4 max-w-[58ch] leading-relaxed text-ink/75">{entry.summary}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>
    </main>
  );
}
