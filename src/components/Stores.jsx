import { Branches } from "./Branches";
import { Ghost, GoldRule, Ground, TONE } from "./Folio";
import { getBranches } from "@/lib/branches";

/* The salons on the home page, backed by Supabase with static fallback.

   The last chapter of the folio: a deeper champagne that runs on down into
   the footer, a faint fort and a bough of the lake's blossom behind the
   address, and a small gold rule at its foot. The photograph of the store
   stays the thing to look at. */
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
      backdrop={
        <>
          <Ground tone={TONE.store} last />
          <Ghost
            name="bough"
            opacity={0.24}
            flip
            className="-top-10 left-0 w-[10rem] sm:w-[13rem] lg:w-[15rem]"
            sizes="15rem"
          />
          <Ghost
            name="fort"
            opacity={0.17}
            className="bottom-0 left-[6%] hidden w-[24rem] lg:block xl:w-[28rem]"
            sizes="28rem"
          />
          <GoldRule className="folio-art bottom-6 left-1/4 hidden h-2 w-40 -translate-x-1/2 opacity-70 lg:block" />
        </>
      }
    />
  );
}
