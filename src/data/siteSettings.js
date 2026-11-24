/* The house's own details — contact, social accounts, and the two
   photographs that stand for it.
   ══════════════════════════════════════════════════════════════════════

   Mirrors public.site_settings (supabase/migrations/0006_site_settings.sql),
   one row, edited from the admin dashboard's Site Settings section. This
   file is what the site falls back on when that row cannot be read, and
   the source of the helpers that turn a stored value into a link, so the
   footer, the contact page and every WhatsApp button build them one way.

   Plain data and pure functions only: it is imported by server and client
   components alike. */

export const DEFAULT_SITE_SETTINGS = {
  phone: "+91 76758 98989 / +91 70933 31313",
  whatsapp: "917675898989",
  email: "info@vasundharadiamondroof.com",

  instagram_url: "https://www.instagram.com/vasundharadiamondrf/",
  facebook_url: "https://www.facebook.com/VasundharaDiamondRoof",
  youtube_url: "",
  pinterest_url: "",

  family_photo: "/our-story/family.jpeg",
  family_photo_alt: "The Kasaraneni family, founders of Vasundhara Diamond Roof",
  veena_photo: "/photos/Vasundhara1544 1 1.jpg",
  veena_photo_alt:
    "A lady of the house seated with her veena, in Vasundhara heirloom jewellery",
  music_url: "/our-story/vasundharamusic.mp3",
  hero_title: "Precious,",
  hero_subtitle: "in every sense.",
  hero_video: "/Intro/web/home-jewellery-540.mp4",
  hero_poster: "/Intro/web/home-jewellery-poster.webp",
  collections_heading: "The art of adornment",
  bridal_video: "/our-story/video.mp4",
  bridal_poster: "/our-story/web/video-still.webp",
  pret_video: "/our-story/5th.mp4",
  pret_poster: "/our-story/web/5th-still.webp",
  occasion_video: "/our-story/6th.mp4",
  occasion_poster: "/our-story/web/6th-still.webp",
  heritage_heading: "Tradition, with room for your own expression.",
  heritage_description: "A familiar form or a detail that reminds you of home can make a piece feel like yours. Our collections carry those connections forward.",
  craftsmanship_heading: "The art of craftsmanship",
  craftsmanship_video: "/our-story/web/video-720.mp4",
  craftsmanship_poster: "/our-story/web/video-still.webp",
};

/* Every column the dashboard may write, and nothing else. */
export const SITE_SETTINGS_FIELDS = Object.keys(DEFAULT_SITE_SETTINGS);

/* The social accounts, in the order the footer shows them. */
export const SOCIAL_FIELDS = [
  { key: "instagram_url", name: "Instagram" },
  { key: "facebook_url", name: "Facebook" },
  { key: "youtube_url", name: "YouTube" },
  { key: "pinterest_url", name: "Pinterest" },
];

/* The row over the defaults. A contact field left blank in the dashboard
   falls back rather than printing nothing; a social link left blank is
   meant — that account is simply not shown — so those stay blank. */
export function withDefaults(row) {
  const settings = { ...DEFAULT_SITE_SETTINGS };
  if (!row) return settings;

  for (const key of SITE_SETTINGS_FIELDS) {
    const value = typeof row[key] === "string" ? row[key].trim() : row[key];
    const isSocial = key.endsWith("_url");
    if (value || isSocial) settings[key] = value ?? "";
  }
  return settings;
}

/* "+91 98490 00000", "098490 00000" and "9849000000" all mean the same
   Indian mobile; wa.me wants 919849000000. A number that is already
   international (11–15 digits) is kept as it is. */
export function whatsappDigits(value) {
  let digits = String(value ?? "").replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  if (digits.length === 10) digits = `91${digits}`;
  return digits.length >= 11 && digits.length <= 15 ? digits : "";
}

export function whatsappHref(settings, message = "Hello Vasundhara Diamond Roof") {
  const digits = whatsappDigits(settings?.whatsapp);
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function telHref(phone) {
  const digits = String(phone ?? "").replace(/[^\d+]/g, "");
  return digits ? `tel:${digits}` : null;
}

export function mailtoHref(email) {
  return email ? `mailto:${email}` : null;
}

/* The accounts that have a link, as { key, name, href }. */
export function socialLinks(settings) {
  return SOCIAL_FIELDS.filter(({ key }) => settings?.[key]).map(({ key, name }) => ({
    key,
    name,
    href: settings[key],
  }));
}
