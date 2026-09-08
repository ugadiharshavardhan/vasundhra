import { Branches } from "./Branches";
import { getBranches } from "@/lib/branches";

/* The salons on the home page, backed by Supabase with static fallback. */
export async function Stores() {
  const branches = await getBranches();
  return (
    <Branches
      heading="Our Stores"
      intro={null}
      branches={branches}
      showMiniatures={true}
    />
  );
}
