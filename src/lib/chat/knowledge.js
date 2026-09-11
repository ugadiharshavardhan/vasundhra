import { getPlates } from "@/lib/jewellery";
import { getFounders } from "@/lib/founders";
import { getBranches } from "@/lib/branches";
import { getNews } from "@/lib/news";
import { getAchievements } from "@/lib/achievements";
import { getSiteSettings } from "@/lib/siteSettings";
import { OFFERINGS } from "@/data/experience";
import { PARTICULARS } from "@/data/house";
import { TRADITIONS } from "@/data/traditions";
import { VIEWING_TYPES, ALL_TIME_SLOTS } from "@/data/privateViewing";
import { toPiece } from "./context";

/* Everything the concierge may know, read the way the pages read it.
   ══════════════════════════════════════════════════════════════════════
   Through the site's own loaders, so the chat and the pages can never
   disagree: the same Supabase rows, the same fallbacks when Supabase is
   down, and the same cache tags — a save in the dashboard reaches the
   concierge's next answer as it reaches the next page view.

   Deliberately absent: enquiries and private-viewing bookings (what
   customers wrote), and prices (toPiece drops them). */
export async function loadKnowledge() {
  const [plates, founders, branches, news, achievements, settings] = await Promise.all([
    getPlates(),
    getFounders(),
    getBranches(),
    getNews(),
    getAchievements(),
    getSiteSettings(),
  ]);

  return {
    pieces: plates.map(toPiece),
    founders,
    branches,
    news,
    achievements,
    contact: { phone: settings.phone, whatsapp: settings.whatsapp, email: settings.email },
    offerings: OFFERINGS,
    particulars: PARTICULARS,
    traditions: TRADITIONS.map(({ name, body }) => ({ name, body })),
    viewingTypes: VIEWING_TYPES,
    timeSlots: ALL_TIME_SLOTS,
  };
}
