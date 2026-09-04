/* The house's stores.

   `hours` is null on every entry on purpose: opening times were not supplied,
   and inventing them would send people to a closed door. Fill each one in as
   an array of lines and the card renders it automatically.

   `image` points at /public/branches/<city>.jpg. Placeholder plates sit at
   those paths now, so overwriting a file with a real photograph is the whole
   job — no code change. */
export const BRANCHES = [
  {
    id: "hyderabad",
    city: "Hyderabad",
    kind: "Main flagship store",
    lines: [
      "Plot No. 775-F, Road No. 45",
      "Near Pillar No. 32, Cable Bridge Flyover Road",
      "Jubilee Hills, Hyderabad",
      "Telangana 500033",
    ],
    hours: null,
    image: "/branches/hyderabad.jpg",
    alt: "The Vasundhara flagship palace salon in Jubilee Hills, Hyderabad",
  },
  {
    id: "vijayawada",
    city: "Vijayawada",
    kind: "Store",
    lines: [
      "39-1-36, Opposite The Gateway Hotel",
      "MG Road, Labbipet",
      "Vijayawada",
      "Andhra Pradesh 520010",
    ],
    hours: null,
    image: "/branches/vijayawada.jpeg",
    alt: "The Vasundhara grand jewellery salon on MG Road, Vijayawada",
  },
  {
    id: "visakhapatnam",
    city: "Visakhapatnam",
    kind: "Office and consultation",
    lines: [
      "Sri Nivasam, D.No. 10-27-1, 2nd Floor",
      "Kailasametta, Facor Layout",
      "Near Four Points Hotel, Visakhapatnam",
      "Andhra Pradesh 530003",
    ],
    hours: null,
    image: "/branches/visakhapatnam.jpg",
    alt: "The Vasundhara private consultation salon in Facor Layout, Visakhapatnam",
  },
];

/* A directions route to the written address — still no invented coordinates
   or place id for the destination.

   Origin is deliberately optional. Passing the visitor's coordinates draws
   the route straight away; omitting them leaves Google Maps to resolve the
   start from the device itself, which is the right behaviour when the browser
   cannot, or may not, say where they are. Either way the link lands on a
   directions view rather than on a search result. */
export const directionsUrl = (branch, origin) => {
  const params = new URLSearchParams({
    api: "1",
    destination: `Vasundhara, ${branch.lines.join(", ")}`,
    travelmode: "driving",
  });

  // A GeolocationCoordinates, straight from getCurrentPosition.
  if (origin) params.set("origin", `${origin.latitude},${origin.longitude}`);

  return `https://www.google.com/maps/dir/?${params.toString()}`;
};
