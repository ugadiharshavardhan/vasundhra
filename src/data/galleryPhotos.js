/* The salon archive, as the grid reads it.

   `stem` is the master's filename without its extension. The two web
   derivatives are built from it by scripts/build-photo-derivatives.js and
   named here rather than stored, so a size change is one line in one place.
   The masters themselves are 5464x8192 and must never be served.

   Two masters came off the shared drive truncated and are not listed:
   VD_12.03.25_97147 and VD_12.03.25_97816R. Re-fetch a clean copy, re-run the
   derivative script, and add them back. */

const WEB = "/photos/web";

const withSources = (photo) => ({
  ...photo,
  thumb: `${WEB}/thumb/${photo.stem}.webp`,
  full: `${WEB}/full/${photo.stem}.webp`,
});

export const GALLERY_PHOTOS = [
  { id: "1", stem: "VD_12.03.25_96666", title: "Royal Heirloom Diamond Necklace", category: "Necklaces" },
  { id: "2", stem: "VD_12.03.25_96696", title: "Uncut Polki & Emerald Bridal Set", category: "Bridal" },
  { id: "3", stem: "VD_12.03.25_96736", title: "Traditional Temple Gold Choker", category: "Chokers" },
  { id: "4", stem: "VD_12.03.25_96762", title: "Victorian Rose Cut Solitaire Ring", category: "Rings" },
  { id: "5", stem: "VD_12.03.25_96819", title: "Handcrafted Heritage Jhumkas", category: "Earrings" },
  { id: "6", stem: "VD_12.03.25_96842", title: "Court Step-Cut Diamond Bangles", category: "Bangles" },
  { id: "7", stem: "VD_12.03.25_96953", title: "Grand Nizam Pearl & Diamond Haar", category: "Necklaces" },
  { id: "8", stem: "VD_12.03.25_97059", title: "Kundan Jadau Masterpiece Choker", category: "Chokers" },
  { id: "9", stem: "VD_12.03.25_97102", title: "Bespoke Royal Solitaire Ring", category: "Rings" },
  { id: "10", stem: "VD_12.03.25_97126", title: "Artisan South Sea Pearl Pendant", category: "Necklaces" },
  { id: "11", stem: "VD_12.03.25_97137", title: "Antique Burmese Ruby Diamond Kada", category: "Bangles" },
  { id: "12", stem: "VD_12.03.25_97222", title: "Crest Diamond Solitaire Tiara", category: "Bridal" },
  { id: "13", stem: "VD_12.03.25_97252", title: "Vasundhara Signature Bridal Set", category: "Bridal" },
  { id: "14", stem: "VD_12.03.25_97267", title: "Golconda Uncut Diamond Choker", category: "Chokers" },
  { id: "15", stem: "VD_12.03.25_97274", title: "Imperial Colombian Emerald Choker", category: "Chokers" },
  { id: "16", stem: "VD_12.03.25_97278", title: "Royal Polki Drop Earrings", category: "Earrings" },
  { id: "17", stem: "VD_12.03.25_97345", title: "Heirloom Multi-Layer Diamond Mala", category: "Necklaces" },
  { id: "18", stem: "VD_12.03.25_97380", title: "Classic Solitaire Tennis Bracelet", category: "Bangles" },
  { id: "19", stem: "VD_12.03.25_97460", title: "Traditional Navratna Diamond Ring", category: "Rings" },
  { id: "20", stem: "VD_12.03.25_97536R", title: "Heritage Gold Filigree Choker", category: "Chokers" },
  { id: "21", stem: "VD_12.03.25_97591R", title: "Fine Brilliant Cut Diamond Collar", category: "Necklaces" },
  { id: "22", stem: "VD_12.03.25_97600R", title: "Handcrafted Temple Kempu Necklace", category: "Necklaces" },
  { id: "23", stem: "VD_12.03.25_97694R", title: "Royal Peacock Polki Brooch", category: "Bridal" },
  { id: "24", stem: "VD_12.03.25_97700R", title: "Bespoke Cushion Cut Solitaire", category: "Rings" },
  { id: "25", stem: "VD_12.03.25_97747R", title: "South Sea Pearl Drop Chandbalis", category: "Earrings" },
  { id: "26", stem: "VD_12.03.25_97756R", title: "Traditional Jadau Emerald Kada", category: "Bangles" },
  { id: "27", stem: "VD_12.03.25_97834R", title: "Diamond Cluster Cocktail Ring", category: "Rings" },
  { id: "28", stem: "VD_12.03.25_97868R", title: "Art Deco Step Cut Diamond Drops", category: "Earrings" },
  { id: "29", stem: "VD_12.03.25_97893R", title: "Bridal Matha Patti with Diamonds", category: "Bridal" },
  { id: "30", stem: "VD_12.03.25_97908R", title: "Heritage Gold Chased Vanki", category: "Bangles" },
  { id: "31", stem: "VD_12.03.25_97951R", title: "Masterpiece Rose Cut Diamond Haar", category: "Necklaces" },
  { id: "32", stem: "VD_12.03.25_98031R", title: "Marquise & Pear Diamond Choker", category: "Chokers" },
  { id: "33", stem: "VD_12.03.25_98038R", title: "Uncut Diamond Navratna Bangle", category: "Bangles" },
  { id: "34", stem: "VD_12.03.25_98071R", title: "Royal Emerald Solitaire Studs", category: "Earrings" },
  { id: "35", stem: "VD_12.03.25_98089R", title: "Vasundhara Heirloom Bridal Nath", category: "Bridal" },
  { id: "36", stem: "VD_12.03.25_98122R", title: "Three-Row Tennis Diamond Necklace", category: "Necklaces" },
  { id: "37", stem: "VD_12.03.25_98165R", title: "Intricate Filigree Diamond Kada", category: "Bangles" },
  { id: "38", stem: "VD_12.03.25_98283R", title: "Step Cut Diamond Solitaire Ring", category: "Rings" },
  { id: "39", stem: "VD_12.03.25_98317", title: "Heritage Gold Temple Jhumkas", category: "Earrings" },
  { id: "40", stem: "VD_12.03.25_98320", title: "Imperial Polki Bridal Choker", category: "Chokers" },
  { id: "41", stem: "VD_12.03.25_98325", title: "Artisan Colombian Emerald Ring", category: "Rings" },
  { id: "42", stem: "VD_12.03.25_98337", title: "Bespoke Solitaire Diamond Drops", category: "Earrings" },
  { id: "43", stem: "VD_12.03.25_98338", title: "Traditional Polki Kada Pair", category: "Bangles" },
  { id: "44", stem: "VD_12.03.25_98387", title: "Royal Diamond Statement Necklace", category: "Necklaces" },
  { id: "45", stem: "VD_12.03.25_98464", title: "Vintage Jadau Choker with Pearls", category: "Chokers" },
  { id: "46", stem: "VD_12.03.25_98542", title: "Bridal Diamond Waistband Vadanam", category: "Bridal" },
  { id: "47", stem: "VD_12.03.25_98545", title: "Grand Royal Wedding Set", category: "Bridal" },
  { id: "48", stem: "VD_12.03.25_98574", title: "Vasundhara Heritage Collection Masterpiece", category: "Necklaces" },
].map(withSources);
