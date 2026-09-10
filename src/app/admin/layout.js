export const metadata = {
  title: "Admin Portal — Vasundhara Diamond Roof",
};

export default function AdminLayout({ children }) {
  return (
    <div className="admin-portal font-futura -mt-[var(--header-h)] min-h-screen bg-[#0c0e12] text-neutral-200">
      {children}
    </div>
  );
}
