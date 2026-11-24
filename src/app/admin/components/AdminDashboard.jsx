"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lockup } from "@/components/Logo";
import { formatBookingDate } from "@/data/privateViewing";
import { RecordModal } from "./RecordModal";
import { SiteSettingsPanel } from "./SiteSettingsPanel";

/* Not a table of records: the house's contact details, social links and
   the two photographs of the house, kept in the single row of
   public.site_settings and edited as one form. It sits in the sidebar with
   the tables but opens SiteSettingsPanel instead of the records view. */
const PREVIEW_PATHS = { jewellery_items: "/jewellery", wedding_jewellery_items: "/jewellery?category=bridal", news: "/news", founders: "/our-story", branches: "/#our-store", achievements: "/our-story", schemes: "/schemes", private_viewings: "/private-viewing", item_enquiries: "/jewellery", site_settings: "/" };

const SETTINGS = {
  id: "site_settings",
  label: "Site Settings",
  icon: "·",
  description: "Homepage background video, Our Story and contact details",
};

const TABLES = [
  {
    id: "jewellery_items",
    label: "Jewellery",
    icon: "·",
    description: "Occasion and Prêt pieces shown in the public catalogue",
  },
  {
    id: "wedding_jewellery_items",
    label: "Wedding",
    icon: "·",
    description: "Bridal pieces shown in the public catalogue",
  },
  {
    id: "news",
    label: "Exhibitions & News",
    icon: "·",
    description: "Atelier stories, exhibitions, and press notes",
  },
  {
    id: "founders",
    label: "Our Story · Directors",
    icon: "·",
    description: "Director profiles, roles, and display order",
  },
  {
    id: "branches",
    label: "Store Branches",
    icon: "·",
    description: "Flagship salons, regional showrooms, and consultation offices",
  },
  {
    id: "achievements",
    label: "Milestones of the House",
    icon: "·",
    description: "Awards and milestones displayed in Our Story",
  },
  {
    id: "schemes",
    label: "Jewellery Savings",
    icon: "·",
    description: "Jewellery purchase plans, benefits and redemption terms",
  },
  {
    id: "item_enquiries",
    label: "Enquiries & Leads",
    icon: "·",
    description: "Client viewing requests and bespoke inquiries",
    customerSubmitted: true,
  },
  {
    id: "private_viewings",
    label: "Private Viewings",
    icon: "·",
    description: "Appointments booked from the private viewing page",
    customerSubmitted: true,
  },
];

/* `customerSubmitted` marks a table whose rows a customer wrote. The admin
   can read a row in full, move its status along and delete it, but not
   rewrite what the customer said: the row opens read-only here, and
   /api/admin/crud refuses any change to it other than its status. */

/* Tables whose rows are leads with a `status`, worked from new to done. */
const LEAD_TABLES = ["item_enquiries", "private_viewings"];

/* One click moves a lead to its next step. A cancelled booking is set from
   the edit dialog, and one click from there reopens it. */
const NEXT_STATUS = {
  item_enquiries: { new: "contacted", contacted: "closed", closed: "new" },
  private_viewings: { new: "confirmed", confirmed: "completed", completed: "new", cancelled: "new" },
};

const TONES = {
  done: { borderColor: "rgba(16,185,129,0.3)", backgroundColor: "rgba(16,185,129,0.1)", color: "#166534" },
  working: { borderColor: "rgba(59,130,246,0.3)", backgroundColor: "rgba(59,130,246,0.1)", color: "#1d4ed8" },
  waiting: { borderColor: "rgba(245,158,11,0.3)", backgroundColor: "rgba(245,158,11,0.1)", color: "#92400e" },
  stopped: { borderColor: "rgba(239,68,68,0.3)", backgroundColor: "rgba(239,68,68,0.1)", color: "#b91c1c" },
};

const statusTone = (row, table) => {
  if (row.is_active === false) return TONES.stopped;
  if (row.status === "cancelled") return TONES.stopped;
  if (table === "founders") {
    return row.is_active !== false ? TONES.done : TONES.stopped;
  }
  if (row.is_active || row.published || row.status === "closed" || row.status === "completed") {
    return TONES.done;
  }
  if (row.status === "contacted" || row.status === "confirmed") return TONES.working;
  return TONES.waiting;
};

const resolveImageUrl = (img) => {
  if (!img) return null;
  if (img.startsWith("http://") || img.startsWith("https://") || img.startsWith("/")) {
    return img;
  }
  return `/photos/web/full/${img}.webp`;
};

function SidebarLink({ tab, active, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(tab.id)}
      className={`group flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors text-left ${
        active
          ? "bg-[#9a6a3e]/15 text-[#795434] border border-[#9a6a3e]/40 shadow-xs"
          : "text-[#786955] hover:bg-[#fbf6ec] hover:text-[#35291f] border border-transparent"
      }`}
    >
      <span className="flex items-center gap-2 min-w-0 truncate">
        <span className="text-xs shrink-0" aria-hidden="true">{tab.icon}</span>
        <span className="truncate">{tab.label}</span>
      </span>
      {active && (
        <span className="h-1.5 w-1.5 rounded-full admin-primary bg-[#9a6a3e] shrink-0 shadow-[0_0_6px_#9a6a3e]" />
      )}
    </button>
  );
}

function LogoutButton({ onClick, pending, compact = false, className = "" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      title="Sign out of Admin Console"
      className={`inline-flex items-center gap-2 rounded-md border border-[#d7c7af] bg-[#fbf6ec] text-xs font-medium text-[#35291f] transition-colors hover:border-red-500/40 hover:bg-red-950/30 hover:text-red-300 disabled:opacity-50 ${
        compact ? "px-2.5 py-1.5" : "px-3.5 py-2"
      } ${className}`}
    >
      <svg
        className="h-3.5 w-3.5 shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        strokeWidth={1.8}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75"
        />
      </svg>
      <span>{pending ? "Signing out..." : "Sign Out"}</span>
    </button>
  );
}

export function AdminDashboard({ user }) {
  const router = useRouter();
  const [activeTable, setActiveTable] = useState("jewellery_items");
  const [data, setData] = useState([]);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [dataSource, setDataSource] = useState(null);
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

  const isSettings = activeTable === SETTINGS.id;
  const [loggingOut, setLoggingOut] = useState(false);

  /* Only the latest request may fill the table. Switching sections while
     the previous section's fetch was still out let its rows land under the
     new heading, and opening one of them gave the new section's form with
     every field blank — a save that could never go through. */
  const fetchSeq = useRef(0);

  // Fetch Table Data
  const fetchData = useCallback(async () => {
    const seq = ++fetchSeq.current;
    // Site Settings loads its own row; it is not one of the crud tables.
    if (activeTable === SETTINGS.id) return;
    setLoading(true);
    setLoadError(null);
    try {
      const params = new URLSearchParams({
        table: activeTable,
        limit: "50",
        page: String(page),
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
      if (seq !== fetchSeq.current) return;
      if (!res.ok || json.error) throw new Error(json.error || "Could not load records");

      setData(json.data || []);
      setDataSource(json.source || "database");
      setTotalCount(json.count || 0);
    } catch (err) {
      if (seq !== fetchSeq.current) return;
      setLoadError(err.message || "Could not load records");
    } finally {
      if (seq === fetchSeq.current) setLoading(false);
    }
  }, [activeTable, search, categoryFilter, statusFilter, router, page]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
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
          : `New record added to ${TABLES.find((t) => t.id === activeTable)?.label ?? "the table"}.`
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
      if (LEAD_TABLES.includes(activeTable)) {
        updates = { status: NEXT_STATUS[activeTable][item.status] ?? "new" };
      } else if (activeTable === "news") {
        updates = { published: !item.published };
      } else if (activeTable === "founders") {
        updates = { is_active: item.is_active === false ? true : false, name: item.name };
      } else {
        updates = { is_active: !item.is_active };
      }

      // Optimistic update
      setData((prev) =>
        prev.map((r) => (r.id === item.id ? { ...r, ...updates } : r))
      );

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
      fetchData();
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

  /* Log out: clear the session cookie, then leave with `replace`, so the
     browser's back button cannot return to the dashboard, and `refresh`, so
     no cached server render of it survives. If the request fails the admin
     is told and stays signed in, rather than being shown a login page while
     the cookie is still valid. */
  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      const res = await fetch("/api/admin/auth", { method: "DELETE" });
      if (!res.ok) throw new Error("Could not log out. Please try again.");
      router.replace("/admin/login");
      router.refresh();
    } catch (err) {
      setLoggingOut(false);
      showToast(err.message || "Could not log out. Please try again.", "error");
    }
  };

  const selectSection = (id) => {
    if (id !== activeTable) {
      // The rows on screen belong to the section being left.
      setData([]);
      setTotalCount(0);
      setLoading(true);
    }
    setPage(1);
    setActiveTable(id);
    setSearch("");
    setCategoryFilter("all");
    setStatusFilter("all");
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

  const currentTableMeta = isSettings
    ? SETTINGS
    : TABLES.find((t) => t.id === activeTable);

  return (
    <div className="flex h-screen overflow-hidden bg-[#f2e8d7] text-[#35291f]">
      {/* ── Toast Notification ── */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-lg border px-5 py-3.5 shadow-2xl text-sm transition-all duration-300 ${
            toast.type === "error"
              ? "border-red-500/50 bg-red-950/90 text-red-200"
              : "border-[#9a6a3e]/60 bg-[#1e1913] text-[#795434]"
          }`}
        >
          <span>{toast.type === "error" ? "⚠️" : "✓"}</span>
          <span>{toast.message}</span>
        </div>
      )}

      {/* ── Fixed Sidebar with Compact Height & Scrollable Nav ── */}
      <aside className="hidden lg:flex w-64 xl:w-72 shrink-0 h-screen sticky top-0 flex-col border-r border-[#d7c7af] bg-[#f2e8d7] p-3.5 xl:p-4 overflow-hidden select-none">
        {/* Brand Header */}
        <div className="shrink-0 border-b border-[#d7c7af] pb-3">
          <Lockup className="h-6 w-auto text-[#9a6a3e]" title="Vasundhara" />
          <div className="mt-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
            <p className="text-[0.65rem] uppercase tracking-[0.2em] text-[#786955]">
              Website administration
            </p>
          </div>
        </div>

        {/* Scrollable Table Switchers Area */}
        <nav className="flex-1 overflow-y-auto min-h-0 py-2.5 space-y-1 pr-1 overscroll-contain">
          <p className="px-2 pb-1.5 text-[0.62rem] font-medium uppercase tracking-[0.22em] text-[#786955]">
            Content & collections
          </p>
          {TABLES.map((tab) => (
            <SidebarLink
              key={tab.id}
              tab={tab}
              active={tab.id === activeTable}
              onSelect={selectSection}
            />
          ))}

          <p className="px-2 pb-1.5 pt-3.5 text-[0.62rem] font-medium uppercase tracking-[0.22em] text-[#786955]">
            Website
          </p>
          <SidebarLink tab={SETTINGS} active={isSettings} onSelect={selectSection} />
        </nav>

        {/* User Info & Actions - Pinned at bottom */}
        <div className="shrink-0 border-t border-[#d7c7af] pt-3 mt-auto">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#9a6a3e]/40 bg-[#9a6a3e]/15 text-xs font-medium uppercase text-[#795434]"
            >
              {(user?.email || "A").charAt(0)}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#35291f] truncate">
                {user?.email || "Super Admin"}
              </p>
              <p className="text-[0.62rem] text-[#9a6a3e] uppercase tracking-wider">
                Website administrator
              </p>
            </div>
          </div>
          <LogoutButton
            onClick={handleLogout}
            pending={loggingOut}
            className="mt-2.5 w-full justify-center py-2 text-xs"
          />
        </div>
      </aside>

      {/* ── Main Panel Content ── */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        {/* Top bar for mobile & quick stats */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#d7c7af] bg-[#f2e8d7]/90 backdrop-blur-md px-4 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="lg:hidden">
              <select
                value={activeTable}
                onChange={(e) => selectSection(e.target.value)}
                aria-label="Section"
                className="rounded-md border border-[#d7c7af] bg-[#fbf6ec] px-3 py-1.5 text-xs text-[#35291f]"
              >
                <optgroup label="Content & collections">
                  {TABLES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.icon} {t.label}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Website">
                  <option value={SETTINGS.id}>
                    {SETTINGS.icon} {SETTINGS.label}
                  </option>
                </optgroup>
              </select>
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-medium text-[#35291f] flex items-center gap-2">
                <span>{currentTableMeta?.icon}</span>
                <span>{currentTableMeta?.label}</span>
                {!isSettings && (
                  <span className="rounded-full border border-[#d7c7af] bg-[#e9dcc6]/80 px-2.5 py-0.5 text-[0.65rem] text-[#9a6a3e]">
                    {totalCount} rows
                  </span>
                )}
              </h1>
              <p className="hidden sm:block text-xs text-[#786955]">
                {currentTableMeta?.description}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
            <Link href={PREVIEW_PATHS[activeTable] || "/"} target="_blank" className="rounded-md border border-[#d7c7af] px-3 py-2 text-xs text-[#795434] hover:bg-[#e9dcc6]">View website ↗</Link>
            {!isSettings && (
              <>
                <button
                  type="button"
                  onClick={fetchData}
                  title="Refresh table"
                  className="rounded-md border border-[#d7c7af] bg-[#fbf6ec] px-3 py-1.5 text-xs text-[#35291f] hover:text-[#35291f] hover:border-neutral-500 transition-colors"
                >
                  ↻ Refresh
                </button>
                {!LEAD_TABLES.includes(activeTable) && <button
                  type="button"
                  onClick={() => {
                    setEditingRecord(null);
                    setModalOpen(true);
                  }}
                  className="rounded-md admin-primary bg-[#9a6a3e] px-3.5 py-1.5 text-xs font-medium text-[#35291f] hover:bg-[#83572e] transition-colors shadow-xs"
                >
                  {activeTable === "founders" ? "+ Add director" : activeTable === "schemes" ? "+ Add Scheme" : "+ Add Record"}
                </button>}
              </>
            )}
            {/* The sidebar, and the log out in it, is desktop only — so
                below lg the top bar carries it. */}
            <LogoutButton
              onClick={handleLogout}
              pending={loggingOut}
              compact
              className="px-2.5 py-1.5 lg:hidden"
            />
          </div>
        </header>

        {isSettings ? (
          <div className="flex-1 p-4 sm:p-8">
            <SiteSettingsPanel onToast={showToast} />
          </div>
        ) : (
        <>
        {/* ── Filters & Search Control Bar ── */}
        <div className="border-b border-[#d7c7af] bg-[#fbf6ec] px-4 py-3 sm:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                placeholder="Search records…"
                value={search}
                onChange={(e) => { setPage(1); setSearch(e.target.value); }}
                className="w-full rounded-md border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-1.5 text-xs text-[#35291f] placeholder-[#978670] focus:border-[#9a6a3e] focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[#786955] hover:text-[#35291f]"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Actions & Export */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#786955] hidden md:inline">Export:</span>
              <button
                type="button"
                onClick={() => handleExport("csv")}
                className="rounded border border-[#d7c7af] bg-[#fbf6ec] px-2.5 py-1 text-[#786955] hover:text-[#35291f] hover:border-neutral-500"
              >
                CSV
              </button>
              <button
                type="button"
                onClick={() => handleExport("json")}
                className="rounded border border-[#d7c7af] bg-[#fbf6ec] px-2.5 py-1 text-[#786955] hover:text-[#35291f] hover:border-neutral-500"
              >
                JSON
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-b border-[#d7c7af] px-4 py-3 sm:px-8">
          {["jewellery_items", "wedding_jewellery_items", "news"].includes(activeTable) && (
            <select aria-label="Filter category" value={categoryFilter} onChange={(event) => { setPage(1); setCategoryFilter(event.target.value); }} className="rounded-md border border-[#d7c7af] bg-[#fbf6ec] px-3 py-2 text-sm text-[#35291f]">
              <option value="all">All categories</option>
              {(activeTable === "news" ? ["Exhibition", "Bridal Atelier", "Atelier Journal", "Heritage", "Announcement"] : ["bridal", "occasion", "pret"]).map((category) => <option key={category} value={category}>{category === "Exhibition" ? "Exhibitions" : category}</option>)}
            </select>
          )}
          <select aria-label="Filter status" value={statusFilter} onChange={(event) => { setPage(1); setStatusFilter(event.target.value); }} className="rounded-md border border-[#d7c7af] bg-[#fbf6ec] px-3 py-2 text-sm text-[#35291f]">
            <option value="all">All statuses</option>
            {(LEAD_TABLES.includes(activeTable) ? Object.keys(NEXT_STATUS[activeTable]) : activeTable === "news" ? ["published", "draft"] : ["active", "inactive"]).map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
          <span className="ml-auto text-xs text-[#786955]">{dataSource === "local" ? "Saved on this computer" : dataSource === "database" ? "Connected database" : ""}</span>
        </div>

        {/* ── Dynamic Data Table View ── */}
        <div className="flex-1 overflow-auto p-4 sm:p-8">
          {loadError ? (
            <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-6 text-sm text-red-800">
              <p>{loadError}</p>
              <button type="button" onClick={fetchData} className="mt-3 underline underline-offset-4">Try again</button>
            </div>
          ) : loading ? (
            <div className="flex h-64 flex-col items-center justify-center gap-3 text-[#786955]">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#9a6a3e] border-t-transparent" />
              <p className="text-xs uppercase tracking-widest">
                Loading records…
              </p>
            </div>
          ) : data.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-[#d7c7af] bg-[#fbf6ec] p-8 text-center">
              <p className="text-sm font-medium text-[#35291f]">
                No records found in {currentTableMeta?.label ?? "this table"}
              </p>
              <p className="mt-1 text-xs text-[#786955]">
                {LEAD_TABLES.includes(activeTable) ? "Requests submitted through the website will appear here." : "Clear your filters or add a record to get started."}
              </p>
              {!LEAD_TABLES.includes(activeTable) && <button
                type="button"
                onClick={() => {
                  setEditingRecord(null);
                  setModalOpen(true);
                }}
                className="mt-4 rounded-md admin-primary bg-[#9a6a3e] px-4 py-2 text-xs font-medium text-[#35291f] hover:bg-[#83572e]"
              >
                {activeTable === "founders" ? "+ Add director Now" : activeTable === "schemes" ? "+ Add Scheme Now" : "+ Add Record Now"}
              </button>}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[#d7c7af] bg-[#fbf6ec] shadow-xl">
              <table className="w-full text-left text-xs text-[#35291f] border-collapse">
                <thead className="border-b border-[#d7c7af] bg-[#fbf6ec] uppercase tracking-wider text-[0.65rem] text-[#786955]">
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
                        <th className="px-4 py-3.5">Date & Duration</th>
                        <th className="px-4 py-3.5">Location & Address</th>
                        <th className="px-4 py-3.5">Summary</th>
                      </>
                    )}
                    {activeTable === "founders" && (
                      <>
                        <th className="px-4 py-3.5">Rank & Role</th>
                        <th className="px-4 py-3.5">Bio Overview</th>
                      </>
                    )}
                    {activeTable === "achievements" && (
                      <>
                        <th className="px-4 py-3.5">Highlight Metric</th>
                        <th className="px-4 py-3.5">Subtitle</th>
                        <th className="px-4 py-3.5">Description</th>
                      </>
                    )}
                    {activeTable === "schemes" && (
                      <>
                        <th className="px-4 py-3.5">Plan / Badge</th>
                        <th className="px-4 py-3.5">Duration</th>
                        <th className="px-4 py-3.5">Monthly Installment</th>
                        <th className="px-4 py-3.5">Bonus / Benefit</th>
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
                    {activeTable === "private_viewings" && (
                      <>
                        <th className="px-4 py-3.5">Salon</th>
                        <th className="px-4 py-3.5">Preferred Slot</th>
                        <th className="px-4 py-3.5">Viewing</th>
                        <th className="px-4 py-3.5">Received</th>
                      </>
                    )}
                    <th className="px-4 py-3.5 text-center">Status</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d7c7af]">
                  {data.map((row) => (
                    <tr
                      key={row.id}
                      className="hover:bg-[#fbf6ec] transition-colors"
                    >
                      {/* Column 1: Record Thumbnail & Primary Title */}
                      <td className="px-4 py-4 align-middle">
                        <div className="flex items-center gap-3.5 sm:gap-4">
                          {row.image ? (
                            <div className="relative h-16 w-16 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-xl border border-[#2d3442] bg-[#fbf6ec] shadow-md group">
                              <Image
                                src={resolveImageUrl(row.image)}
                                alt={row.title || row.name || "item"}
                                fill
                                className="object-cover transition-transform duration-300 group-hover:scale-105"
                                unoptimized
                              />
                            </div>
                          ) : (
                            (!["item_enquiries", "private_viewings"].includes(activeTable)) && (
                              <div className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-xl border border-[#252b37] bg-[#fbf6ec] text-2xl text-[#786955] shadow-sm select-none">
                                {activeTable === "wedding_jewellery_items" ? "💍" : activeTable === "jewellery_items" ? "💎" : activeTable === "news" ? "📰" : activeTable === "branches" ? "📍" : activeTable === "achievements" ? "🏆" : activeTable === "schemes" ? "🪙" : "🏛️"}
                              </div>
                            )
                          )}
                          <div className="min-w-0 max-w-[20rem] sm:max-w-[28rem]">
                            <button type="button" onClick={() => { setEditingRecord(row); setModalOpen(true); }}
                              title={row.title || row.name || row.item_title || "Untitled"}
                              className="text-base sm:text-[1.08rem] font-medium text-[#35291f] leading-snug tracking-tight line-clamp-2"
                            >
                              {row.title || row.name || row.item_title || "Untitled"}
                            </button>
                            <p className="mt-1 text-xs text-[#786955] truncate">
                              {activeTable === "private_viewings" ? (
                                <>
                                  <span className="font-medium text-[#795434]">{row.reference}</span>
                                  <span className="mx-1 text-[#786955]">·</span>
                                  <span>{row.phone}</span>
                                </>
                              ) : (
                                <>
                                  {row.code ? (
                                    <>
                                      <span className="font-medium text-[#795434]">{row.code}</span>
                                      <span className="mx-1.5 text-[#786955]">·</span>
                                    </>
                                  ) : null}
                                  <span className="text-[#786955]">ID: {row.id}</span>
                                </>
                              )}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Jewellery / Wedding Columns */}
                      {(activeTable === "jewellery_items" ||
                        activeTable === "wedding_jewellery_items") && (
                        <>
                          <td className="px-4 py-4 whitespace-nowrap align-middle">
                            <span className="rounded border border-[#d7c7af] bg-[#e9dcc6]/60 px-2.5 py-1 text-xs font-medium uppercase tracking-wider text-[#795434]">
                              {row.category}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-[#786955] whitespace-nowrap align-middle">
                            <p className="text-sm font-medium text-[#35291f]">
                              {row.metal_type || "Not specified"} {row.gold_quality || ""}
                            </p>
                            <p className="mt-0.5 text-xs text-[#786955]">
                              {row.gross_weight_g ? `${row.gross_weight_g}g` : "N/A"} /{" "}
                              {row.net_weight_g ? `${row.net_weight_g}g` : "N/A"}
                            </p>
                          </td>
                          <td className="px-4 py-4 text-sm text-[#35291f] max-w-[15rem] align-middle">
                            <p className="line-clamp-2 leading-relaxed">{row.stones || "N/A"}</p>
                          </td>
                        </>
                      )}

                      {/* Branches Columns */}
                      {activeTable === "branches" && (
                        <>
                          <td className="px-4 py-4 whitespace-nowrap align-middle">
                            <p className="text-base font-medium text-[#35291f]">{row.name || row.city}</p>
                            <p className="mt-0.5 text-xs text-[#795434]">{row.city}</p>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap align-middle">
                            <span className="rounded border border-[#d7c7af] bg-[#e9dcc6]/60 px-2.5 py-1 text-xs uppercase tracking-wider text-[#35291f]">
                              {row.kind || "Store"}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-xs text-[#35291f] max-w-[18rem] truncate align-middle">
                            {row.address}
                          </td>
                          <td className="px-4 py-4 text-[#35291f] whitespace-nowrap align-middle">
                            <p className="text-sm text-[#35291f]">{row.phone || "N/A"}</p>
                            <p className="mt-0.5 text-xs text-[#786955]">{row.timings || "N/A"}</p>
                          </td>
                        </>
                      )}

                      {/* News Columns */}
                      {activeTable === "news" && (
                        <>
                          <td className="px-4 py-4 whitespace-nowrap align-middle">
                            <span className="rounded border border-[#d7c7af] bg-[#e9dcc6]/60 px-2.5 py-1 text-xs uppercase tracking-wider text-[#795434]">
                              {row.category}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-xs text-[#35291f] whitespace-nowrap align-middle">
                            <p className="font-medium text-[#35291f]">{row.date}</p>
                            {row.start_date && row.end_date && (
                              <p className="mt-0.5 text-[0.7rem] text-[#795434]">
                                {row.start_date} – {row.end_date}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-4 text-xs text-[#35291f] max-w-[16rem] align-middle">
                            <p className="font-medium text-[#35291f] truncate">{row.location || "N/A"}</p>
                            {row.address && (
                              <p className="mt-0.5 text-[0.7rem] text-[#786955] line-clamp-1">
                                {row.address}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-4 text-xs sm:text-sm text-[#35291f] max-w-[18rem] truncate align-middle">
                            {row.summary}
                          </td>
                        </>
                      )}

                      {/* Founders Columns */}
                      {activeTable === "founders" && (
                        <>
                          <td className="px-4 py-4 whitespace-nowrap align-middle">
                            <p className="text-base font-medium text-[#35291f]">{row.role}</p>
                            <p className="mt-0.5 text-xs text-[#786955]">{row.rank}</p>
                          </td>
                          <td className="px-4 py-4 text-xs sm:text-sm text-[#35291f] max-w-[22rem] truncate align-middle">
                            {row.body}
                          </td>
                        </>
                      )}

                      {/* Achievements Columns */}
                      {activeTable === "achievements" && (
                        <>
                          <td className="px-4 py-4 whitespace-nowrap align-middle">
                            <span className="rounded border border-[#9a6a3e]/40 bg-[#9a6a3e]/10 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#795434]">
                              {row.highlight}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-xs text-[#786955] whitespace-nowrap align-middle">
                            {row.subtitle}
                          </td>
                          <td className="px-4 py-4 text-xs sm:text-sm text-[#35291f] max-w-[22rem] truncate align-middle">
                            {row.description}
                          </td>
                        </>
                      )}

                      {/* Schemes Columns */}
                      {activeTable === "schemes" && (
                        <>
                          <td className="px-4 py-4 whitespace-nowrap align-middle">
                            <span className="rounded border border-[#9a6a3e]/40 bg-[#9a6a3e]/15 px-2.5 py-1 text-xs font-semibold text-[#795434]">
                              {row.badge || "Scheme"}
                            </span>
                            <p className="mt-1 text-[0.72rem] text-[#786955] max-w-[14rem] truncate">
                              {row.tagline || ""}
                            </p>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap align-middle text-xs">
                            <span className="font-semibold text-emerald-400">
                              {row.duration_months ? `${row.duration_months} Months` : "11 Months"}
                            </span>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap align-middle text-xs text-[#35291f]">
                            <p className="font-medium text-[#35291f]">{row.monthly_amount || "Flexible"}</p>
                          </td>
                          <td className="px-4 py-4 text-xs text-[#795434] max-w-[18rem] truncate align-middle">
                            {row.bonus_benefit || "Standard Benefits"}
                          </td>
                        </>
                      )}

                      {/* Enquiries Columns */}
                      {activeTable === "item_enquiries" && (
                        <>
                          <td className="px-4 py-4 whitespace-nowrap align-middle">
                            <p className="text-base font-medium text-[#35291f]">{row.item_title}</p>
                            <p className="mt-0.5 text-xs text-[#786955]">
                              Code: {row.item_code} · {row.enquiry_type}
                            </p>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap align-middle">
                            <p className="text-sm font-medium uppercase text-[#795434]">
                              {row.contact_via}
                            </p>
                            <p className="text-xs text-[#786955]">{row.phone || row.email || "N/A"}</p>
                          </td>
                          <td className="px-4 py-4 text-xs sm:text-sm text-[#786955] max-w-[16rem] truncate align-middle">
                            {row.message || "N/A"}
                          </td>
                          <td className="px-4 py-4 text-xs text-[#786955] whitespace-nowrap align-middle">
                            {row.created_at ? new Date(row.created_at).toLocaleDateString() : "N/A"}
                          </td>
                        </>
                      )}

                      {/* Private Viewing Columns */}
                      {activeTable === "private_viewings" && (
                        <>
                          <td className="px-4 py-4 whitespace-nowrap align-middle">
                            <p className="text-base font-medium text-[#35291f]">{row.branch_city}</p>
                            <p className="mt-0.5 text-xs text-[#786955]">{row.branch_id}</p>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap align-middle">
                            <p className="text-sm font-medium text-[#35291f]">{formatBookingDate(row.preferred_date)}</p>
                            <p className="mt-0.5 text-xs text-[#795434]">{row.preferred_time}</p>
                          </td>
                          <td className="px-4 py-4 text-xs sm:text-sm text-[#35291f] max-w-[14rem] align-middle">
                            <p className="truncate font-medium">{row.viewing_type}</p>
                            {row.guest_email && <p className="mt-1 break-all text-xs text-[#35291f]">{row.guest_email}</p>}
                            {row.guest_message && <p className="mt-1 whitespace-pre-wrap break-words text-xs text-[#35291f]">{row.guest_message}</p>}
                            {row.piece && (
                              <p className="truncate text-xs text-[#786955]">Piece: {row.piece}</p>
                            )}
                          </td>
                          <td className="px-4 py-4 text-xs text-[#786955] whitespace-nowrap align-middle">
                            {row.created_at
                              ? new Date(row.created_at).toLocaleString("en-IN", {
                                  dateStyle: "medium",
                                  timeStyle: "short",
                                })
                              : "N/A"}
                          </td>
                        </>
                      )}

                      {/* Status Column with Toggle Button */}
                      <td className="px-4 py-4 text-center whitespace-nowrap align-middle">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(row)}
                          title={
                            activeTable === "founders"
                              ? row.is_active !== false
                                ? "Click to set Hidden"
                                : "Click to set Appear"
                              : "Click to toggle status"
                          }
                          className="group inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium uppercase tracking-wider transition-colors"
                          style={statusTone(row, activeTable)}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          <span>
                            {LEAD_TABLES.includes(activeTable)
                              ? row.status
                              : activeTable === "news"
                              ? row.published
                                ? "Published"
                                : "Draft"
                              : activeTable === "founders"
                              ? row.is_active !== false
                                ? "Appear"
                                : "Hidden"
                              : row.is_active
                              ? "Active"
                              : "Hidden"}
                          </span>
                        </button>
                      </td>

                      {/* Action Buttons */}
                      <td className="px-4 py-4 text-right whitespace-nowrap align-middle">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingRecord(row);
                              setModalOpen(true);
                            }}
                            className="rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3 py-1.5 text-xs font-medium text-[#35291f] hover:border-[#9a6a3e] hover:text-[#35291f] hover:bg-[#d7c7af] transition-colors shadow-xs"
                          >
                            {currentTableMeta?.customerSubmitted ? "View" : "Edit"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingRecord(row)}
                            className="rounded-lg border border-red-900/40 bg-red-950/20 px-2.5 py-1.5 text-xs font-medium text-red-400 hover:bg-red-950/50 hover:text-red-200 transition-colors shadow-xs"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex items-center justify-between gap-4 border-t border-[#d7c7af] px-4 py-4 text-xs text-[#786955]">
                <span>Showing {(page - 1) * 50 + 1}–{Math.min(page * 50, totalCount)} of {totalCount}</span>
                <div className="flex gap-3">
                  <button type="button" disabled={page === 1} onClick={() => setPage((value) => value - 1)} className="disabled:opacity-40">Previous</button>
                  <button type="button" disabled={page * 50 >= totalCount} onClick={() => setPage((value) => value + 1)} className="disabled:opacity-40">Next</button>
                </div>
              </div>
            </div>
          )}
        </div>
        </>
        )}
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
        readOnly={Boolean(currentTableMeta?.customerSubmitted && editingRecord?.id)}
      />

      {/* ── Delete Confirmation Dialog ── */}
      {deletingRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="w-full max-w-md rounded-xl border border-red-900/50 bg-[#161414] p-6 shadow-2xl text-[#35291f]">
            <h3 className="text-lg font-medium text-red-400 flex items-center gap-2">
              <span>⚠️</span> Delete Record Permanently?
            </h3>
            <p className="mt-3 text-xs leading-relaxed text-[#35291f]">
              Are you sure you want to delete{" "}
              <strong className="text-[#35291f]">
                {deletingRecord.title || deletingRecord.name || deletingRecord.code || "this row"}
              </strong>{" "}
              from <span className="text-[#9a6a3e]">{currentTableMeta?.label ?? "this table"}</span>?
              This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingRecord(null)}
                className="rounded-md px-4 py-2 text-xs text-[#786955] hover:bg-[#e9dcc6] transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDeleteConfirm}
                className="rounded-md bg-red-700 px-4 py-2 text-xs font-medium text-[#35291f] hover:bg-red-600 disabled:opacity-50 transition-colors"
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
