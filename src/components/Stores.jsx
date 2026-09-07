import { Branches } from "./Branches";
import { getBranches } from "@/lib/branches";

/* The salons on the home page, backed by Supabase with static fallback. */
export async function Stores() {
  const branches = await getBranches();
  return (
    <Branches
      heading="Three doors"
      intro="Hyderabad, Vijayawada and Visakhapatnam. Pieces are best seen under true daylight, and nothing stays behind glass."
      branches={branches}
    />
  );
}
