import { Branches } from "./Branches";
import { getBranches } from "@/lib/branches";

/* The salons on the home page, backed by Supabase with static fallback.
   Combined seamlessly with the above section layout without separate border or miniatures. */
export async function Stores() {
  const branches = await getBranches();
  return (
    <Branches
      id="our-store"
      heading="Our Store"
      intro={null}
      branches={branches}
      showMiniatures={false}
      hideBooking={true}
    />
  );
}
