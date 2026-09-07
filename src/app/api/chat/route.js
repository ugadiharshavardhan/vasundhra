import { NextResponse } from "next/server";
import { CATALOGUE } from "@/data/jewelleryCatalogue";
import { BRANCHES } from "@/data/branches";
import { FOUNDERS, PARTICULARS } from "@/data/house";

// Prepare concise catalogue knowledge index
const CATALOGUE_ITEMS = CATALOGUE.map((item) => ({
  id: item.id || item.plate_no,
  code: item.code,
  title: item.title,
  category: item.category,
  group: item.group,
  metalType: item.metalType || "Gold",
  goldQuality: item.goldQuality || "22kt",
  grossWeight: item.grossWeightG ? `${item.grossWeightG}g` : null,
  netWeight: item.netWeightG ? `${item.netWeightG}g` : null,
  stones: item.stones,
  image: item.image,
  url: `/${item.group === "wedding" ? "wedding" : "jewellery"}?plate=${item.plate_no || item.code}`,
}));

export async function POST(request) {
  try {
    const { messages = [] } = await request.json();
    if (!messages.length) {
      return NextResponse.json({ error: "No messages provided" }, { status: 400 });
    }

    const latestMessage = messages[messages.length - 1];
    const userQuery = (latestMessage?.content || "").trim().toLowerCase();

    // ── Semantic & Intent Matching ──
    const matchedPieces = [];
    const keywords = userQuery.split(/\s+/).filter((w) => w.length > 2);

    for (const item of CATALOGUE_ITEMS) {
      const searchTarget = `${item.title} ${item.category} ${item.stones || ""} ${item.metalType} ${item.goldQuality} ${item.code}`.toLowerCase();
      let score = 0;

      for (const kw of keywords) {
        if (searchTarget.includes(kw)) score += 1;
      }

      // Specific intent boosts
      if (userQuery.includes("polki") && (item.title.toLowerCase().includes("polki") || item.stones?.toLowerCase().includes("polk"))) {
        score += 3;
      }
      if (userQuery.includes("choker") && item.title.toLowerCase().includes("choker")) {
        score += 3;
      }
      if (userQuery.includes("bridal") || userQuery.includes("bride") || userQuery.includes("wedding")) {
        if (item.group === "wedding" || item.category === "bride") score += 3;
      }
      if (userQuery.includes("emerald") && item.stones?.toLowerCase().includes("emerald")) {
        score += 2;
      }
      if (userQuery.includes("pearl") && item.stones?.toLowerCase().includes("pearl")) {
        score += 2;
      }
      if (userQuery.includes("ruby") && item.stones?.toLowerCase().includes("rub")) {
        score += 2;
      }
      if (userQuery.includes("jhumka") || userQuery.includes("earring")) {
        if (item.title.toLowerCase().includes("jhumka") || item.title.toLowerCase().includes("earring")) score += 3;
      }
      if (userQuery.includes("haram") || userQuery.includes("necklace")) {
        if (item.title.toLowerCase().includes("haram") || item.title.toLowerCase().includes("necklace")) score += 3;
      }
      if (userQuery.includes("groom") && item.category === "groom") {
        score += 4;
      }
      if (userQuery.includes("engagement") && item.category === "engagement") {
        score += 4;
      }

      if (score > 0) {
        matchedPieces.push({ item, score });
      }
    }

    matchedPieces.sort((a, b) => b.score - a.score);
    const topRecommendations = matchedPieces.slice(0, 3).map((m) => m.item);

    // ── Context-aware response generation ──
    let reply = "";
    let actionSuggestions = [];

    // Intent: Store / Branches / Locations / Directions
    if (
      userQuery.includes("branch") ||
      userQuery.includes("store") ||
      userQuery.includes("location") ||
      userQuery.includes("address") ||
      userQuery.includes("hyderabad") ||
      userQuery.includes("vijayawada") ||
      userQuery.includes("visakhapatnam") ||
      userQuery.includes("vizag") ||
      userQuery.includes("timing") ||
      userQuery.includes("hour")
    ) {
      reply =
        "Vasundhara Diamond Roof welcomes you to our signature salons across South India:\n\n" +
        "• **Hyderabad (Flagship Salon)**: Plot No. 775-F, Road No. 45, Jubilee Hills (near Pillar 32 Cable Bridge). Open daily 10:30 AM – 8:00 PM.\n" +
        "• **Vijayawada (Grand Salon)**: 39-1-36, MG Road, Labbipet (Opposite The Gateway Hotel). Open daily 10:30 AM – 8:00 PM.\n" +
        "• **Visakhapatnam (Consultation Salon)**: Sri Nivasam, D.No. 10-27-1, 2nd Floor, Facor Layout, Kailasametta. Private consultations by appointment.\n\n" +
        "Would you like to reserve a private bridal appointment at any of our salons?";
      actionSuggestions = ["Book Private Viewing", "View Hyderabad Salon", "View Bridal Jewellery"];
    }
    // Intent: Private viewing / Appointments / Consultation
    else if (
      userQuery.includes("appointment") ||
      userQuery.includes("viewing") ||
      userQuery.includes("consultation") ||
      userQuery.includes("book") ||
      userQuery.includes("visit")
    ) {
      reply =
        "Our private viewing suites offer an intimate, one-on-one session with our senior master jewellers and bridal stylists. We can arrange:\n\n" +
        "1. **In-Salon Private Suite**: Personalized bridal trousseau curation at our Hyderabad, Vijayawada, or Visakhapatnam salons.\n" +
        "2. **Bespoke Atelier Design**: Custom heirloom creation from initial sketches to finished gold casting.\n\n" +
        "You can reserve your appointment on our [Private Viewing page](/private-viewing) or contact our concierge directly at +91 98490 00000.";
      actionSuggestions = ["Go to Private Viewing", "Explore Bridal Collection", "Our Store Locations"];
    }
    // Intent: Custom / Bespoke / Heirloom Remodeling
    else if (
      userQuery.includes("custom") ||
      userQuery.includes("bespoke") ||
      userQuery.includes("remodel") ||
      userQuery.includes("order") ||
      userQuery.includes("design")
    ) {
      reply =
        "At Vasundhara Diamond Roof, bespoke craftsmanship is our hallmark. Guided by our philosophy that *'the stone is never trapped'*:\n\n" +
        "• Every setting is cut so gemstones can be serviced, restored, or reimagined for future generations.\n" +
        "• We create custom wedding trousseaus, syndicate polki chokers, and royal kadas tailored to your family's heritage.\n" +
        "• Our design director Ms. Neha Anumolu and master karigars work closely with you from sketch to final polish.\n\n" +
        "Let us know what piece you have in mind or visit our atelier for a consultation.";
      actionSuggestions = ["Book Custom Consultation", "View Occasion Jewellery", "See Craftsmanship Principles"];
    }
    // Intent: Gold purity / Hallmarking / Stones / Certifications
    else if (
      userQuery.includes("purity") ||
      userQuery.includes("hallmark") ||
      userQuery.includes("gold quality") ||
      userQuery.includes("22kt") ||
      userQuery.includes("18kt") ||
      userQuery.includes("diamond quality") ||
      userQuery.includes("certificate") ||
      userQuery.includes("polki")
    ) {
      reply =
        "Vasundhara maintains strict, uncompromising standards for gold purity and gemological integrity:\n\n" +
        "• **Gold Purity**: Every gold piece is crafted in BIS-hallmarked 22kt (916) or 18kt (750) pure alloy, stamped with government certification.\n" +
        "• **Syndicate Polkies**: We exclusively select uncut natural syndicate diamonds set in pure 24kt gold foil using traditional Jadau techniques.\n" +
        "• **Gemstones**: Certified Zambian & Colombian emeralds, Burmese rubies, and untreated natural Basra and South Sea pearls.\n" +
        "• **Weight Transparency**: Every piece carries a permanent certificate distinguishing the exact Gross Weight from Net Metal Weight with no hidden stone weight.";
      actionSuggestions = ["View Polki Chokers", "View Certified Diamonds", "Find Nearest Store"];
    }
    // Intent: Founders / History / Heritage
    else if (
      userQuery.includes("founder") ||
      userQuery.includes("owner") ||
      userQuery.includes("who started") ||
      userQuery.includes("history") ||
      userQuery.includes("about") ||
      userQuery.includes("story")
    ) {
      reply =
        "Vasundhara Diamond Roof was built on decades of master craftsmanship and devotion to South Indian fine jewellery:\n\n" +
        "• **Mr. Anil Kumar Kasaraneni** (Executive Director & Co-Director) guides our institutional foundation and strategic expansion.\n" +
        "• **Ms. Ayushi Kasaraneni** (Director of Sales & Marketing) drives our brand vision, bespoke customer experience, and digital presence.\n" +
        "• **Mr. Ashish Kasaraneni** (Director of Operations) oversees our artisan network, sourcing, and logistics.\n" +
        "• **Ms. Neha Anumolu** (Director of Design & Production) collaborates with master karigars to translate royal concepts into timeless jewels.\n\n" +
        "You can read our complete chronicle on the [Our Story page](/our-story).";
      actionSuggestions = ["Read Our Story", "Browse Archival Sketchbook", "Contact Salon"];
    }
    // Intent: Jewellery Catalogue Search / Specific Recommendations
    else if (topRecommendations.length > 0) {
      const top = topRecommendations[0];
      const recList = topRecommendations
        .map(
          (p) =>
            `• **${p.title}** (${p.code})\n  - Purity: ${p.goldQuality} ${p.metalType}\n  - Gemstones: ${p.stones || "Fine Diamonds"}\n  - [Explore Plate ${p.title} →](${p.url})`
        )
        .join("\n\n");

      reply =
        `From our archival collection, here are pieces curated specifically for your interest:\n\n` +
        recList +
        `\n\nEach creation is handcrafted in our workshop with distinct gross and net weights. Would you like to inspect high-resolution plates or schedule a private viewing?`;
      actionSuggestions = [
        `View ${top.title.slice(0, 20)}...`,
        "View All Jewellery",
        "Book Private Viewing",
      ];
    }
    // Fallback General Etiquette
    else {
      reply =
        "Welcome to the Vasundhara Diamond Roof digital concierge. I am trained on our complete archival jewellery sketchbook, master karigar techniques, and boutique salons.\n\n" +
        "I can assist you with:\n" +
        "• **Archival Jewellery**: Syndicate polki chokers, South Sea pearl harams, emerald jhumkas, and daily diamond kadas.\n" +
        "• **Bridal Trousseau**: Complete bridal suites, groom kantha haars, and engagement solitaires.\n" +
        "• **Store Visits**: Flagship salons in Hyderabad (Jubilee Hills), Vijayawada (MG Road), and Visakhapatnam.\n" +
        "• **Bespoke Services**: Private viewings, heirloom remodeling, and custom gold commissions.\n\n" +
        "What category or piece can I present to you today?";
      actionSuggestions = [
        "Bridal Chokers & Polkies",
        "Store Locations & Timings",
        "Custom Bespoke Jewellery",
        "Gold Purity & Hallmarks",
      ];
    }

    return NextResponse.json({
      reply,
      recommendations: topRecommendations,
      actionSuggestions,
    });
  } catch (err) {
    console.error("Chat API error:", err);
    return NextResponse.json(
      {
        reply:
          "Our concierge is momentarily attending to a guest in our salon. Please explore our [Jewellery Sketchbook](/jewellery) or visit our [Private Viewing page](/private-viewing) for immediate assistance.",
        recommendations: [],
        actionSuggestions: ["Browse Jewellery", "Store Salons", "Private Viewing"],
      },
      { status: 500 }
    );
  }
}
