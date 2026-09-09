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
    kind: "Flagship Store",
    lines: [
      "Plot No.- 1367/1,",
      "Rd Number 67, Jubilee Hills, Hyderabad,",
      "Telangana 500033",
    ],
    hours: [
      "Mon - Sat, 11am - 7pm",
      "Sunday, 11:30am - 5:30pm",
    ],
    image: "/branches/hyderabad.jpg",
    alt: "Vasundhara flagship store in Jubilee Hills, Hyderabad",
  },
  {
    id: "vijayawada",
    city: "Vijayawada",
    kind: "Store",
    lines: [
      "39-1-36, Opposite The Gateway Hotel,",
      "MG Road, Labbipet, Vijayawada,",
      "Andhra Pradesh 520010",
    ],
    hours: [
      "Mon - Sat, 11am - 7pm",
      "Sunday, 11:30am - 5:30pm",
    ],
    image: "/branches/vijayawada.jpeg",
    alt: "The Vasundhara grand jewellery salon on MG Road, Vijayawada",
  },
  {
    id: "visakhapatnam",
    city: "Visakhapatnam",
    kind: "Office and consultation",
    lines: [
      "Sri Nivasam, D.No. 10-27-1, 2nd Floor,",
      "Kailasametta, Facor Layout,",
      "Visakhapatnam, Andhra Pradesh 530003",
    ],
    hours: [
      "Mon - Sat, 11am - 7pm",
      "Sunday, 11:30am - 5:30pm",
    ],
    image: "/branches/visakhapatnam.jpg",
    alt: "The Vasundhara private consultation salon in Facor Layout, Visakhapatnam",
  },
];

/* A directions route to the written address. */
export const directionsUrl = (branch, origin) => {
  const dest = Array.isArray(branch.lines)
    ? branch.lines.join(" ").replace(/\s+/g, " ").trim()
    : branch.address || branch.city;
  const params = new URLSearchParams({
    api: "1",
    destination: `Vasundhara, ${dest}`,
    travelmode: "driving",
  });

  // A GeolocationCoordinates, straight from getCurrentPosition.
  if (origin) params.set("origin", `${origin.latitude},${origin.longitude}`);

  return `https://www.google.com/maps/dir/?${params.toString()}`;
};
