export const metadata = {
  title: "Admin Portal | Vasundhara Diamond Roof",
};

export default function AdminLayout({ children }) {
  return (
    <div className="admin-portal font-futura -mt-[var(--header-h)] min-h-screen bg-[#f2e8d7] text-[#35291f]">
      {children}
    </div>
  );
}
