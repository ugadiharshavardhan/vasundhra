/* What the house is, beyond the pieces.

   All three blocks below are written from the brand deck and from copy the
   house has supplied, so they say nothing it has not already said about
   itself. Nothing here is inferred: FOUNDERS shipped empty for a long time
   precisely because invented biography against a real family would have left
   fabrication on the record under their own masthead.

   Each founder wants:

     { name, rank, role, body, image, alt }

   `rank` is the standing — the line above the name. `image` is optional and
   points at a file in /public; without one the entry renders as type alone,
   which is how it is set today because no portraits have been supplied. Drop
   a portrait in and that entry gains one, on its own, with no code change.

   This is the roster as given. If the house has an office above these four —
   a Managing Director, a founder emeritus — add them at the top of the list
   and they lead the section. */
export const FOUNDERS = [
  {
    name: "Mr. Anil Kumar Kasaraneni",
    rank: "Executive Director",
    role: "Co-Director",
    body: "Mr. Anil Kumar provides strategic oversight and institutional strength to the business, serving as a foundational pillar behind the brand's sustainable commercial expansion.",
    is_active: true,
  },
  {
    name: "Ms. Ayushi Kasaraneni",
    rank: "Executive Director",
    role: "Director of Sales & Marketing",
    body: "Representing the dynamic second generation of leadership, Ayushi drives brand strategy, consumer experience, and digital transformation, connecting the house's heritage with contemporary communication and customer experience.",
    is_active: true,
  },
  {
    name: "Mr. Ashish Kasaraneni",
    rank: "Executive Director",
    role: "Director of Operations",
    body: "Ashish oversees operational networks, supply chain infrastructure, and inventory frameworks that support a seamless experience across the house.",
    is_active: true,
  },
  {
    name: "Ms. Neha Anumolu",
    rank: "Executive Director",
    role: "Director of Design & Production",
    body: "Working closely with master artisans, Neha translates design concepts into finely crafted jewellery, ensuring that technical production meets the house's standards of quality and detail.",
    is_active: true,
  },
];

/* Why the work is the way it is. These are claims about method, which the
   house makes about itself throughout the site, rather than claims about
   people or dates. */
export const PARTICULARS = [
  {
    title: "The stone is never trapped",
    body: "A setting is cut so the stone can come out of it again. Nothing is glued and nothing is crimped shut, because a piece that cannot be opened cannot be repaired, re-sized, or made into the next thing somebody needs it to be.",
  },
  {
    title: "The back is finished like the front",
    body: "The underside of a mount is worked to the same standard as the face, and the gallery beneath a stone is pierced so light reaches it from behind. Almost nobody sees either. That is rather the point of doing it.",
  },
  {
    title: "The method is not hurried",
    body: "Uncut stones are laid into pure gold foil by hand, the way the court workshops did it. It is slower than a claw setting and it cannot be mechanised, and it is the reason a polki piece reads warm at the edge rather than black.",
  },
  {
    title: "It is drawn before it is cut",
    body: "Every commission is drawn first and approved before any metal is worked. Bring a stone, an heirloom to rework, or an occasion. What leaves the workshop is what was agreed on paper.",
  },
];
