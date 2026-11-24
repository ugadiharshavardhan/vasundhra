import { getBranches } from "@/lib/branches";
import { PrivateViewingPageClient } from "./PrivateViewingPageClient";

export const metadata = {
  title: "Private Viewing | Vasundhara Diamond Roof",
  description: "Request a private jewellery viewing in Hyderabad, Vijayawada or Visakhapatnam.",
};

export default async function PrivateViewingPage() {
  const branches = await getBranches();
  return <PrivateViewingPageClient branches={branches} />;
}
