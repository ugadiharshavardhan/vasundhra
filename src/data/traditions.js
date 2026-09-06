import { BrilliantCrown, BrilliantProfile, EmeraldCut, RoseCut } from "@/components/Ornaments";

/* Four traditions, and the cut each one actually uses — polki is flat-backed
   and rose-cut, court stones are step cut — so the drawing is chosen for the
   tradition rather than repeated four times.

   One source of truth: the home page strip and the Jewellery page both read
   this, so their copy can never drift apart.

   Each tradition now carries a photograph from the salon archive; the cut
   drawing stays as the fallback, so setting `image` back to null returns the
   schematic with no other change. */
export const TRADITIONS = [
  {
    name: "Heritage",
    cut: "Round brilliant, crown",
    Cut: BrilliantCrown,
    image:
      "/photos/web/full/VD_12.03.25_97600R.webp",
    alt:
      "A layered temple gold necklace worn in profile",
    body:
      "Closed-back mounts, hand-finished galleries, and stones set so they can be reset. The settings are built for the second and third owner as much as the first.",
  },
  {
    name: "Mythology",
    cut: "Step cut, table",
    Cut: EmeraldCut,
    image:
      "/photos/web/full/VD_12.03.25_98165R.webp",
    alt:
      "A figured gold necklace over a purple silk blouse",
    body:
      "Motifs drawn from the epics — the lotus, the serpent, the peacock. Old iconography, cut and set for the way people dress now.",
  },
  {
    name: "Royalty",
    cut: "Rose cut, flat back",
    Cut: RoseCut,
    image:
      "/photos/web/full/VD_12.03.25_98283R.webp",
    alt:
      "A kundan choker and haram worn with a lotus garland",
    body:
      "Kundan and polki, the court traditions in which uncut diamonds are laid into pure gold foil rather than held in claws. Nothing about the method has been hurried since.",
  },
  {
    name: "Tribal art",
    cut: "Round brilliant, elevation",
    Cut: BrilliantProfile,
    image:
      "/photos/web/full/VD_12.03.25_98122R.webp",
    alt:
      "A broad hammered gold kada on the wrist",
    body:
      "Silverwork and forms borrowed from the craft traditions of the subcontinent, kept deliberately rough where the roughness is the point.",
  },
];
