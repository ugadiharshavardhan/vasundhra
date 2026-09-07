"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Lockup } from "@/components/Logo";
import { RecordModal } from "./RecordModal";

const TABLES = [
  {
    id: "jewellery_items",
    label: "Jewellery",
    icon: "💎",
    description: "Occasion, Daily, Baby, and Cocktail collection",
  },
  {
    id: "wedding_jewellery_items",
    label: "Wedding",
    icon: "💍",
    description: "Bridal, Groom, and Engagement collections",
  },
  {
    id: "news",
    label: "News & Dispatches",
    icon: "📰",
    description: "Atelier stories, exhibitions, and press notes",
  },
  {
    id: "founders",
    label: "Founders",
    icon: "🏛️",
    description: "Leadership team, directorship offices, and bios",
  },
  {
    id: "branches",
    label: "Store Branches",
    icon: "📍",
    description: "Flagship salons, regional showrooms, and consultation offices",
  },
  {
    id: "item_enquiries",
    label: "Enquiries & Leads",
    icon: "📩",
    description: "Client viewing requests and bespoke inquiries",
  },
];

const resolveImageUrl = (img) => {
  if (!img) return null;
  if (img.startsWith("http://") || img.startsWith("https://") || img.startsWith("/")) {
    return img;
  }
  return `https://caifxloihrcrqtwqpatw.supabase.co/storage/v1/object/public/jewellery-images/${img}.webp`;
};

export function AdminDashboard({ user }) {
  const router = useRouter();
  const [activeTable, setActiveTable] = useState("jewellery_items");
  const [data, setData] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  // Delete State
  const [deletingRecord, setDeletingRecord] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Fetch Table Data
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        table: activeTable,
        limit: "150",
      });
      if (search) params.set("search", search);
      if (categoryFilter !== "all") params.set("category", categoryFilter);
      if (statusFilter !== "all") params.set("status", statusFilter);

      const res = await fetch(`/api/admin/crud?${params.toString()}`);
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const json = await res.json();
      if (json.error) throw new Error(json.error);

      setData(json.data || []);
      setTotalCount(json.count || 0);
    } catch (err) {
      showToast(err.message || "Failed to load records", "error");
    } finally {
      setLoading(false);
    }
  }, [activeTable, search, categoryFilter, statusFilter, router]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handle Create / Edit Save
  const handleSaveRecord = async (formData) => {
    setIsSaving(true);
    try {
      const isEditing = Boolean(editingRecord?.id);
      const url = "/api/admin/crud";
      const method = isEditing ? "PUT" : "POST";
      const body = isEditing
        ? { table: activeTable, id: editingRecord.id, updates: formData }
        : { table: activeTable, record: formData };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const json = await res.json();
      if (!res.ok || json.error) throw new Error(json.error || "Save failed");

      showToast(
        isEditing
          ? `Record updated successfully.`
          : `New record added to ${activeTable}.`
      );
      fetchData();
    } catch (err) {
      throw err;
    } finally {
      setIsSaving(false);
    }
  };

  // Handle Quick Status Toggle
  const handleToggleStatus = async (item) => {
    try {
      let updates = {};
      if (activeTable === "item_enquiries") {
        const nextStatus =
          item.status === "new"
            ? "contacted"
            : item.status === "contacted"
            ? "closed"
            : "new";
        updates = { status: nextStatus };
      } else if (activeTable === "news") {
        updates = { published: !item.published };
      } else {
        updates = { is_active: !item.is_active };
      }

      const res = await fetch("/api/admin/crud", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ table: activeTable, id: item.id, updates }),
      });

      const json = await res.json();
      if (!res.ok || json.error) throw new Error(json.error || "Update failed");

      showToast("Status updated");
      fetchData();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  // Handle Delete Record
  const handleDeleteConfirm = async () => {
    if (!deletingRecord) return;
    setIsDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/crud?table=${activeTable}&id=${deletingRecord.id}`,
        { method: "DELETE" }
      );
      const json = await res.json();
      if (!res.ok || json.error) throw new Error(json.error || "Delete failed");

      showToast("Record deleted permanently.");
      setDeletingRecord(null);
      fetchData();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setIsDeleting(false);
    }
  };

  // Handle Logout
  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.push("/admin/login");
  };

  // Export JSON or CSV
  const handleExport = (format = "json") => {
    if (format === "json") {
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${activeTable}_export.json`;
      a.click();
    } else {
      if (!data.length) return;
      const headers = Object.keys(data[0]);
      const csvContent = [
        headers.join(","),
        ...data.map((row) =>
          headers
            .map((h) => `"${String(row[h] ?? "").replace(/"/g, '""')}"`)
            .join(",")
        ),
      ].join("\n");
      const blob = new Blob([csvContent], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${activeTable}_export.csv`;
      a.click();
    }
  };

  const currentTableMeta = TABLES.find((t) => t.id === activeTable);

  return (
    <div className="flex h-screen overflow-hidden bg-[#0c0e12] text-neutral-200">
      {/* ── Toast Notification ── */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-lg border px-5 py-3.5 shadow-2xl text-sm transition-all duration-300 ${
            toast.type === "error"
              ? "border-red-500/50 bg-red-950/90 text-red-200"
              : "border-[#9a6a3e]/60 bg-[#1e1913] text-[#e3bb93]"
          }`}
        >
          <span>{toast.type === "error" ? "⚠️" : "✓"}</span>
          <span>{toast.message}</span>
        </div>
      )}

      {/* ── Fixed Non-Scrollable Sidebar ── */}
      <aside className="hidden lg:flex w-72 shrink-0 h-screen sticky top-0 flex-col justify-between border-r border-[#1e232b] bg-[#101318] p-6 overflow-hidden select-none">
        <div>
          {/* Brand Header */}
          <div className="border-b border-[#1e232b] pb-6">
            <Lockup className="h-7 w-auto text-[#9a6a3e]" title="Vasundhara" />
            <div className="mt-3 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
              <p className="text-[0.68rem] uppercase tracking-[0.2em] text-neutral-400 font-mono">
                Database Console
              </p>
            </div>
          </div>

          {/* Table Switchers */}
          <nav className="mt-6 space-y-1.5">
            <p className="px-3 pb-2 text-[0.65rem] font-medium uppercase tracking-[0.22em] text-neutral-500">
              Tables & Catalogues
            </p>
            {TABLES.map((tab) => {
              const active = tab.id === activeTable;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTable(tab.id);
                    setSearch("");
                    setCategoryFilter("all");
                    setStatusFilter("all");
                  }}
                  className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-3 text-left text-sm transition-all duration-200 ${
                    active
                      ? "border border-[#9a6a3e]/40 bg-[#9a6a3e]/15 text-white font-medium shadow-xs"
                      : "text-neutral-400 hover:bg-[#161a22] hover:text-white"
                  }`}
                >
                  <span className="text-base">{tab.icon}</span>
                  <div className="flex-1 truncate">
                    <p className="truncate leading-none">{tab.label}</p>
                    <span className="text-[0.68rem] text-neutral-500 font-mono">
                      {tab.id}
                    </span>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Info & Actions */}
        <div className="border-t border-[#1e232b] pt-5">
          <div className="flex items-center justify-between">
            <div className="truncate">
              <p className="text-xs font-medium text-white truncate">
                {user?.email || "Super Admin"}
              </p>
              <p className="text-[0.65rem] text-[#9a6a3e] uppercase tracking-wider font-mono">
                Full Database Access
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Log out"
              className="rounded-md border border-[#2a303c] p-2 text-neutral-400 hover:bg-[#202530] hover:text-white transition-colors"
            >
              ⎋
            </button>
          </div>
        </div>
      </aside>

      {/* ── Main Panel Content ── */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        {/* Top bar for mobile & quick stats */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#1e232b] bg-[#101318]/90 backdrop-blur-md px-4 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="lg:hidden">
              <select
                value={activeTable}
                onChange={(e) => setActiveTable(e.target.value)}
                className="rounded-md border border-[#2a303c] bg-[#161a22] px-3 py-1.5 text-xs text-white"
              >
                {TABLES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.icon} {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-medium text-white flex items-center gap-2">
                <span>{currentTableMeta?.icon}</span>
                <span>{currentTableMeta?.label}</span>
                <span className="rounded-full border border-neutral-700 bg-neutral-800/80 px-2.5 py-0.5 text-[0.65rem] font-mono text-[#9a6a3e]">
                  {totalCount} rows
                </span>
              </h1>
              <p className="hidden sm:block text-xs text-neutral-400">
                {currentTableMeta?.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={fetchData}
              title="Refresh table"
              className="rounded-md border border-[#2a303c] bg-[#161a22] px-3 py-1.5 text-xs text-neutral-300 hover:text-white hover:border-neutral-500 transition-colors"
            >
              ↻ Refresh
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingRecord(null);
                setModalOpen(true);
              }}
              className="rounded-md bg-[#9a6a3e] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#83572e] transition-colors shadow-xs"
            >
              + Add Record
            </button>
          </div>
        </header>

        {/* ── Filters & Search Control Bar ── */}
        <div className="border-b border-[#1e232b] bg-[#13161c] px-4 py-3 sm:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                placeholder="Search across columns..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-md border border-[#252b36] bg-[#1a1e27] px-3.5 py-1.5 text-xs text-white placeholder-neutral-500 focus:border-[#9a6a3e] focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-neutral-400 hover:text-white"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Actions & Export */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-neutral-500 hidden md:inline">Export:</span>
              <button
                type="button"
                onClick={() => handleExport("csv")}
                className="rounded border border-[#2a303c] bg-[#161a22] px-2.5 py-1 text-neutral-400 hover:text-white hover:border-neutral-500"
              >
                CSV
              </button>
              <button
                type="button"
                onClick={() => handleExport("json")}
                className="rounded border border-[#2a303c] bg-[#161a22] px-2.5 py-1 text-neutral-400 hover:text-white hover:border-neutral-500"
              >
                JSON
              </button>
            </div>
          </div>
        </div>

        {/* ── Dynamic Data Table View ── */}
        <div className="flex-1 overflow-auto p-4 sm:p-8">
          {loading ? (
            <div className="flex h-64 flex-col items-center justify-center gap-3 text-neutral-400">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#9a6a3e] border-t-transparent" />
              <p className="text-xs uppercase tracking-widest font-mono">
                Querying Supabase Database...
              </p>
            </div>
          ) : data.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-[#252a33] bg-[#12151b] p-8 text-center">
              <p className="text-sm font-medium text-neutral-300">
                No records found in {activeTable}
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                Try clearing your search query or add a new record to get started.
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditingRecord(null);
                  setModalOpen(true);
                }}
                className="mt-4 rounded-md bg-[#9a6a3e] px-4 py-2 text-xs font-medium text-white hover:bg-[#83572e]"
              >
                + Add Record Now
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[#222731] bg-[#14171d] shadow-xl">
              <table className="w-full text-left text-xs text-neutral-300 border-collapse">
                <thead className="border-b border-[#222731] bg-[#181d24] uppercase tracking-wider text-[0.65rem] text-neutral-400 font-mono">
                  <tr>
                    <th className="px-4 py-3.5">Record</th>
                    {(activeTable === "jewellery_items" ||
                      activeTable === "wedding_jewellery_items") && (
                      <>
                        <th className="px-4 py-3.5">Category</th>
                        <th className="px-4 py-3.5">Specs (Gross/Net)</th>
                        <th className="px-4 py-3.5">Stones</th>
                      </>
                    )}
                    {activeTable === "branches" && (
                      <>
                        <th className="px-4 py-3.5">City & Salon</th>
                        <th className="px-4 py-3.5">Kind</th>
                        <th className="px-4 py-3.5">Full Address</th>
                        <th className="px-4 py-3.5">Contact & Timings</th>
                      </>
                    )}
                    {activeTable === "news" && (
                      <>
                        <th className="px-4 py-3.5">Category</th>
                        <th className="px-4 py-3.5">Date</th>
                        <th className="px-4 py-3.5">Summary</th>
                      </>
                    )}
                    {activeTable === "founders" && (
                      <>
                        <th className="px-4 py-3.5">Rank & Role</th>
                        <th className="px-4 py-3.5">Bio Overview</th>
                      </>
                    )}
                    {activeTable === "item_enquiries" && (
                      <>
                        <th className="px-4 py-3.5">Item Asked</th>
                        <th className="px-4 py-3.5">Contact Method</th>
                        <th className="px-4 py-3.5">Message / Note</th>
                        <th className="px-4 py-3.5">Received</th>
                      </>
                    )}
                    <th className="px-4 py-3.5 text-center">Status</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1e232b]">
                  {data.map((row) => (
                    <tr
                      key={row.id}
                      className="hover:bg-[#181d26] transition-colors"
                    >
                      {/* Column 1: Record Thumbnail & Primary Title */}
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          {row.image && (
                            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded border border-neutral-700 bg-neutral-900 group">
                              <Image
                                src={resolveImageUrl(row.image)}
                                alt={row.title || row.name || "item"}
                                fill
                                className="object-cover"
                                unoptimized
                              />
                              {row.image.includes("supabase.co") && (
                                <span
                                  title="Stored in Supabase Cloud Storage"
                                  className="absolute bottom-0.5 right-0.5 rounded-full bg-emerald-950/80 px-1 text-[0.55rem] font-mono text-emerald-400 border border-emerald-500/40"
                                >
                                  ☁
                                </span>
                              )}
                            </div>
                          )}
                          <div className="max-w-[16rem] truncate">
                            <p className="font-medium text-white truncate">
                              {row.title || row.name || row.item_title || "Untitled"}
                            </p>
                            <p className="text-[0.65rem] text-neutral-500 font-mono truncate">
                              {row.code ? <span className="text-[#9a6a3e]">{row.code} · </span> : ""}ID: {row.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Jewellery / Wedding Columns */}
                      {(activeTable === "jewellery_items" ||
                        activeTable === "wedding_jewellery_items") && (
                        <>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span className="rounded border border-neutral-700 bg-neutral-800/60 px-2 py-0.5 text-[0.65rem] uppercase tracking-wider text-[#9a6a3e]">
                              {row.category}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-neutral-400 whitespace-nowrap">
                            <p className="text-white">
                              {row.metal_type || "Gold"} {row.gold_quality || ""}
                            </p>
                            <p className="text-[0.65rem] text-neutral-500">
                              {row.gross_weight_g ? `${row.gross_weight_g}g` : "—"} /{" "}
                              {row.net_weight_g ? `${row.net_weight_g}g` : "—"}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 text-neutral-400 max-w-[14rem] truncate">
                            {row.stones || "—"}
                          </td>
                        </>
                      )}

                      {/* Branches Columns */}
                      {activeTable === "branches" && (
                        <>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <p className="font-medium text-white">{row.name || row.city}</p>
                            <p className="text-[0.68rem] text-[#9a6a3e] font-mono">{row.city}</p>
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span className="rounded border border-neutral-700 bg-neutral-800/60 px-2 py-0.5 text-[0.65rem] uppercase tracking-wider text-neutral-300">
                              {row.kind || "Store"}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-neutral-400 max-w-[18rem] truncate">
                            {row.address}
                          </td>
                          <td className="px-4 py-3.5 text-neutral-400 whitespace-nowrap">
                            <p className="text-white font-mono text-[0.7rem]">{row.phone || "—"}</p>
                            <p className="text-[0.65rem] text-neutral-500">{row.timings || "—"}</p>
                          </td>
                        </>
                      )}

                      {/* News Columns */}
                      {activeTable === "news" && (
                        <>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span className="rounded border border-neutral-700 bg-neutral-800/60 px-2 py-0.5 text-[0.65rem] uppercase tracking-wider text-[#9a6a3e]">
                              {row.category}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 font-mono text-neutral-400 whitespace-nowrap">
                            {row.date}
                          </td>
                          <td className="px-4 py-3.5 text-neutral-400 max-w-[20rem] truncate">
                            {row.summary}
                          </td>
                        </>
                      )}

                      {/* Founders Columns */}
                      {activeTable === "founders" && (
                        <>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <p className="text-white font-medium">{row.role}</p>
                            <p className="text-[0.65rem] text-neutral-500 font-mono">
                              {row.rank}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 text-neutral-400 max-w-[22rem] truncate">
                            {row.body}
                          </td>
                        </>
                      )}

                      {/* Enquiries Columns */}
                      {activeTable === "item_enquiries" && (
                        <>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <p className="text-white">{row.item_title}</p>
                            <p className="text-[0.65rem] text-neutral-500 font-mono">
                              Code: {row.item_code} · {row.enquiry_type}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <p className="text-white uppercase font-mono text-[0.68rem] text-[#9a6a3e]">
                              {row.contact_via}
                            </p>
                            <p className="text-neutral-400">{row.phone || row.email || "—"}</p>
                          </td>
                          <td className="px-4 py-3.5 text-neutral-400 max-w-[16rem] truncate">
                            {row.message || "—"}
                          </td>
                          <td className="px-4 py-3.5 font-mono text-neutral-500 whitespace-nowrap">
                            {row.created_at ? new Date(row.created_at).toLocaleDateString() : "—"}
                          </td>
                        </>
                      )}

                      {/* Status Column with Toggle Button */}
                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(row)}
                          title="Click to toggle status"
                          className="group inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[0.62rem] font-medium uppercase tracking-wider transition-colors"
                          style={{
                            borderColor:
                              row.is_active || row.published || row.status === "closed"
                                ? "rgba(16,185,129,0.3)"
                                : row.status === "contacted"
                                ? "rgba(59,130,246,0.3)"
                                : "rgba(245,158,11,0.3)",
                            backgroundColor:
                              row.is_active || row.published || row.status === "closed"
                                ? "rgba(16,185,129,0.1)"
                                : row.status === "contacted"
                                ? "rgba(59,130,246,0.1)"
                                : "rgba(245,158,11,0.1)",
                            color:
                              row.is_active || row.published || row.status === "closed"
                                ? "#34d399"
                                : row.status === "contacted"
                                ? "#60a5fa"
                                : "#fbbf24",
                          }}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          <span>
                            {activeTable === "item_enquiries"
                              ? row.status
                              : activeTable === "news"
                              ? row.published
                                ? "Published"
                                : "Draft"
                              : row.is_active
                              ? "Active"
                              : "Hidden"}
                          </span>
                        </button>
                      </td>

                      {/* Action Buttons */}
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingRecord(row);
                              setModalOpen(true);
                            }}
                            className="rounded border border-[#2a303c] bg-[#1a1e27] px-2.5 py-1 text-neutral-300 hover:border-[#9a6a3e] hover:text-white transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingRecord(row)}
                            className="rounded border border-red-900/40 bg-red-950/20 px-2 py-1 text-red-400 hover:bg-red-950/50 hover:text-red-200 transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* ── Record Modal (Create / Edit) ── */}
      <RecordModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingRecord(null);
        }}
        onSave={handleSaveRecord}
        table={activeTable}
        record={editingRecord}
        isSaving={isSaving}
      />

      {/* ── Delete Confirmation Dialog ── */}
      {deletingRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="w-full max-w-md rounded-xl border border-red-900/50 bg-[#161414] p-6 shadow-2xl text-neutral-200">
            <h3 className="text-lg font-medium text-red-400 flex items-center gap-2">
              <span>⚠️</span> Delete Record Permanently?
            </h3>
            <p className="mt-3 text-xs leading-relaxed text-neutral-300">
              Are you sure you want to delete{" "}
              <strong className="text-white font-mono">
                {deletingRecord.title || deletingRecord.name || deletingRecord.code || "this row"}
              </strong>{" "}
              from <span className="font-mono text-[#9a6a3e]">{activeTable}</span>?
              This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingRecord(null)}
                className="rounded-md px-4 py-2 text-xs text-neutral-400 hover:bg-neutral-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDeleteConfirm}
                className="rounded-md bg-red-700 px-4 py-2 text-xs font-medium text-white hover:bg-red-600 disabled:opacity-50 transition-colors"
              >
                {isDeleting ? "Deleting..." : "Yes, Delete Record"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
