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
    name: "Hyderabad Flagship Palace Salon",
    kind: "Flagship Store",
    lines: [
      "Plot no: 775 F, Road no .45,",
      "Jubilee Hills, Hyderabad - 500033",
    ],
    address: "Plot no:775 F, Road no .45, Jubilee hills, Hyderabad -500033",
    phone: "+91 76758 98989 / +91 70933 31313",
    email: "info@vasundharadiamondroof.com",
    map_link: "https://goo.gl/maps/SoPU2mnkaa1fCfKa8",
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
    name: "Vijayawada Grand Salon",
    kind: "Store",
    lines: [
      "39-1-36, Opposite The Gateway Hotel,",
      "MG Road, Vijayawada - 520010",
    ],
    address: "39-1-36, Opposite The Gateway Hotel, MG Road, Vijayawada-520010",
    phone: "0866-6674488 / +91 91000 15222 / 333",
    email: "info@vasundharadiamondroof.com",
    map_link: "https://www.google.com/maps/search/?api=1&query=Vasundhara+39-1-36+Opposite+The+Gateway+Hotel+MG+Road+Vijayawada+520010",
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
    name: "Visakhapatnam Private Consultation Salon",
    kind: "Office and consultation",
    lines: [
      "Sri Nivasam D-No -10-27-1, 2nd Floor,",
      "Kailasa metta, Facor Layout,",
      "Near by 4points hotel, Visakhapatnam - 530003",
    ],
    address: "Sri Nivasam D-No -10-27-1, 2nd floor Kailasa metta, facor layout, Near by 4points hotel Visakhapatnam-530003",
    phone: "+91 83329 54322",
    email: "info@vasundharadiamondroof.com",
    map_link: "https://www.google.com/maps/search/?api=1&query=Vasundhara+Sri+Nivasam+D-No+10-27-1+2nd+floor+Kailasa+metta+facor+layout+Visakhapatnam+530003",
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
