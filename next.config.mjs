/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  turbopack: {
    root: process.cwd(),
  },
  images: {
    /* How long an optimised photograph may be reused before the browser
       asks again. The optimiser takes whichever is longer, this or the
       upstream file's own max-age, and the catalogue's photographs come out
       of Supabase storage with an hour on them — so an hour was all anyone
       got, and a reader who came back in the afternoon re-fetched every
       photograph on the site.

       31 days is safe here because these URLs are immutable in practice:
       the dashboard writes each upload under `${Date.now()}_name.ext` (see
       app/api/admin/upload/route.js), so replacing a photograph produces a
       new name, the row points at the new URL, and nothing is left holding
       a stale one. Next has no way to invalidate this cache, so that
       property is what the number rests on — if uploads are ever made to
       overwrite a fixed path, bring this back down with them.

       The folio's own paintings do not depend on this: they are imported in
       components/Folio.jsx, so they carry a content hash and are served
       immutable for a year. */
    minimumCacheTTL: 2678400,

    /* AVIF first, WebP behind it. The optimiser reads the browser's Accept
       header and serves the first of these it will take, so a browser
       without AVIF is not asked to guess — it simply gets the WebP, which
       is what every browser got before.

       AVIF is roughly a fifth smaller than WebP at the same quality, and
       this site is photographs of jewellery on a painted sheet: large,
       detailed, and the whole reason a page weighs what it does. It costs
       about half again as long to encode, but that is paid once per size
       per file, on the first request, and then held for the 31 days above.

       Both formats are cached separately, so the optimiser's cache on disk
       roughly doubles. See maximumDiskCacheSize if that ever matters. */
    formats: ["image/avif", "image/webp"],

    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
      {
        protocol: "https",
        hostname: "encrypted-tbn0.gstatic.com",
      },
      {
        protocol: "https",
        hostname: "**.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/about",
        destination: "/our-story",
        permanent: true,
      },
      {
        source: "/about-us",
        destination: "/our-story",
        permanent: true,
      },
      {
        source: "/wedding",
        destination: "/jewellery?category=bridal",
        permanent: true,
      },
      {
        source: "/gallery",
        destination: "/jewellery",
        permanent: true,
      },
      {
        source: "/experience",
        destination: "/contact",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
