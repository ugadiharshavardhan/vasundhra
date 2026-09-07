import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/adminAuth";
import { AdminDashboard } from "./components/AdminDashboard";

export const metadata = {
  title: "Admin Console — Vasundhara Diamond Roof",
  description: "Administrative console and table-by-table database CRUD operations.",
};

export default async function AdminPage() {
  const session = await getAdminSession();

  if (!session) {
    redirect("/admin/login");
  }

  return <AdminDashboard user={session} />;
}
