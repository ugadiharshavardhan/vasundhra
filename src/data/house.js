/* What the house is, beyond the pieces.

   Two of the three blocks below are written from the brand deck and from the
   copy already running on the site, so they say nothing the house has not
   already said about itself.

   FOUNDERS is the third, and it is deliberately empty. Putting invented names,
   titles or dates against a real family would leave fabricated biography on
   the record under their own masthead — the same reason the News page ships
   with no entries. The section is built and styled; add entries here and it
   appears, with no other change. Each one wants:

     { name, role, body, image, alt }

   `image` is optional and points at a file in /public; without one the entry
   renders as type alone, which is a legitimate way to set it. */
export const FOUNDERS = [];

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
    body: "Every commission is drawn first and approved before any metal is worked. Bring a stone, an heirloom to rework, or an occasion — what leaves the workshop is what was agreed on paper.",
  },
];
