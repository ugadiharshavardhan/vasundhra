import { BrilliantCrown, BrilliantProfile, EmeraldCut, RoseCut } from "@/components/Ornaments";

/* Four traditions, and the cut each one actually uses — polki is flat-backed
   and rose-cut, court stones are step cut — so the drawing is chosen for the
   tradition rather than repeated four times.

   One source of truth: the home page strip and the Jewellery page both read
   this, so their copy can never drift apart.

   Each `image` is a live slot: drop a file into /public, set the path and alt
   text, and the photograph replaces the schematic with no other change. */
export const TRADITIONS = [
  {
    name: "Heritage",
    cut: "Round brilliant, crown",
    Cut: BrilliantCrown,
    image: null,
    alt: "",
    body:
      "Closed-back mounts, hand-finished galleries, and stones set so they can be reset. The settings are built for the second and third owner as much as the first.",
  },
  {
    name: "Mythology",
    cut: "Step cut, table",
    Cut: EmeraldCut,
    image: null,
    alt: "",
    body:
      "Motifs drawn from the epics — the lotus, the serpent, the peacock. Old iconography, cut and set for the way people dress now.",
  },
  {
    name: "Royalty",
    cut: "Rose cut, flat back",
    Cut: RoseCut,
    image: null,
    alt: "",
    body:
      "Kundan and polki, the court traditions in which uncut diamonds are laid into pure gold foil rather than held in claws. Nothing about the method has been hurried since.",
  },
  {
    name: "Tribal art",
    cut: "Round brilliant, elevation",
    Cut: BrilliantProfile,
    image: null,
    alt: "",
    body:
      "Silverwork and forms borrowed from the craft traditions of the subcontinent, kept deliberately rough where the roughness is the point.",
  },
];
