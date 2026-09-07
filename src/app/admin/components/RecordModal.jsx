"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";

const resolveImageUrl = (img) => {
  if (!img) return "";
  if (img.startsWith("http://") || img.startsWith("https://") || img.startsWith("/")) {
    return img;
  }
  return `https://caifxloihrcrqtwqpatw.supabase.co/storage/v1/object/public/jewellery-images/${img}.webp`;
};

export function RecordModal({
  isOpen,
  onClose,
  onSave,
  table,
  record,
  isSaving,
}) {
  const [formData, setFormData] = useState({});
  const [error, setError] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (record) {
      setFormData({ ...record });
    } else {
      if (table === "jewellery_items") {
        setFormData({
          code: `VDR-JWL-${Math.floor(100 + Math.random() * 900)}`,
          title: "",
          category: "occasion",
          metal_type: "Gold",
          gold_quality: "22kt",
          gross_weight_g: "",
          net_weight_g: "",
          stones: "Polkies And Pearls",
          image: "",
          price_inr: "",
          is_active: true,
        });
      } else if (table === "wedding_jewellery_items") {
        setFormData({
          code: `VDR-WED-${Math.floor(100 + Math.random() * 900)}`,
          title: "",
          category: "bride",
          metal_type: "Gold",
          gold_quality: "22kt",
          gross_weight_g: "",
          net_weight_g: "",
          stones: "Polkies And Emeralds",
          image: "",
          price_inr: "",
          is_active: true,
        });
      } else if (table === "news") {
        setFormData({
          title: "",
          category: "Exhibition",
          date: new Date().toISOString().split("T")[0],
          summary: "",
          body: "",
          image: "",
          published: true,
        });
      } else if (table === "branches") {
        setFormData({
          city: "",
          name: "",
          kind: "Store",
          address: "",
          phone: "+91 ",
          email: "",
          timings: "10:30 AM – 8:30 PM (Mon – Sun)",
          image: "",
          is_active: true,
        });
      } else if (table === "founders") {
        setFormData({
          name: "",
          rank: "Executive Director",
          role: "Director of Operations",
          body: "",
          image: "",
        });
      } else if (table === "item_enquiries") {
        setFormData({
          item_code: "VDR-01",
          item_title: "",
          enquiry_type: "Viewing Request",
          contact_via: "whatsapp",
          name: "",
          phone: "",
          email: "",
          message: "",
          status: "new",
        });
      }
    }
    setError(null);
    setUploadError(null);
  }, [record, table, isOpen]);

  if (!isOpen) return null;

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // ── Supabase File Upload Handler ──
  const handleFileUpload = async (file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setUploadError("Please select a valid image file (JPEG, PNG, WebP, AVIF).");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setUploadError("Image size exceeds 10MB limit.");
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    try {
      const data = new FormData();
      data.append("file", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: data,
      });

      const json = await res.json();
      if (!res.ok || json.error) {
        throw new Error(json.error || "Failed to upload image to Supabase Storage");
      }

      // Store the Supabase Storage public CDN URL into record
      handleChange("image", json.url);
    } catch (err) {
      setUploadError(err.message || "Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Auto-derive fields behind the scenes to maintain clean professional data:
    const payload = { ...formData };

    if (table === "jewellery_items" || table === "wedding_jewellery_items") {
      if (!payload.plate_no) {
        payload.plate_no = (payload.code || "01").replace(/[^0-9]/g, "").slice(-2) || "01";
      }
      if (!payload.alt) {
        payload.alt = `${payload.title || "Jewellery piece"} — Vasundhara Diamond Roof`;
      }
    }

    if (table === "news") {
      if (!payload.slug) {
        payload.slug = (payload.title || "dispatch")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
      }
    }

    if (table === "founders") {
      if (!payload.alt) {
        payload.alt = `${payload.name || "Founder"}, ${payload.role || "Executive"}`;
      }
    }

    try {
      await onSave(payload);
      onClose();
    } catch (err) {
      setError(err.message || "Failed to save record");
    }
  };

  const isEditing = Boolean(record?.id);
  const isSupabaseImage = formData.image?.includes("supabase.co/storage");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 backdrop-blur-md p-4 sm:p-6">
      <div className="relative w-full max-w-2xl rounded-2xl border border-[#262c36] bg-[#13161c] p-6 shadow-2xl sm:p-8 text-neutral-200 animate-fadeIn">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#212630] pb-4">
          <div>
            <span className="text-[0.68rem] uppercase tracking-[0.22em] text-[#9a6a3e] font-mono">
              {table.replace(/_/g, " ")}
            </span>
            <h2 className="text-xl font-medium text-white tracking-tight">
              {isEditing ? "Edit Item Details" : "Create New Item"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-neutral-400 hover:bg-[#1f242d] hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-red-500/40 bg-red-950/40 p-3 text-xs text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4 max-h-[72vh] overflow-y-auto pr-1">
          {/* ── IMAGE UPLOADER SECTION (Supabase Storage) ── */}
          {table !== "item_enquiries" && (
            <div className="rounded-xl border border-[#262c36] bg-[#161a22] p-4">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs uppercase tracking-wider text-neutral-400 font-mono">
                  Piece Photography / Image
                </label>
                {isSupabaseImage && (
                  <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-950/40 px-2.5 py-0.5 text-[0.62rem] font-mono text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Supabase Storage Active
                  </span>
                )}
              </div>

              {/* Upload Zone / Preview */}
              {formData.image ? (
                <div className="flex items-center gap-4 rounded-lg border border-[#2b323e] bg-[#1a1f28] p-3">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md border border-neutral-700 bg-neutral-900">
                    <Image
                      src={resolveImageUrl(formData.image)}
                      alt="Uploaded image"
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-mono text-white truncate">
                      {formData.image.split("/").pop()}
                    </p>
                    <p className="mt-0.5 text-[0.68rem] text-neutral-400 truncate">
                      {formData.image}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded border border-[#333a47] bg-[#222733] px-2.5 py-1.5 text-xs text-neutral-300 hover:text-white transition-colors"
                    >
                      Replace
                    </button>
                    <button
                      type="button"
                      onClick={() => handleChange("image", "")}
                      className="rounded border border-red-900/40 bg-red-950/30 px-2.5 py-1.5 text-xs text-red-400 hover:text-red-200 transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center transition-all ${
                    dragActive
                      ? "border-[#9a6a3e] bg-[#9a6a3e]/10"
                      : "border-[#2e3542] hover:border-[#9a6a3e]/60 hover:bg-[#1c202a]"
                  }`}
                >
                  {isUploading ? (
                    <div className="flex flex-col items-center gap-2">
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#9a6a3e] border-t-transparent" />
                      <p className="text-xs font-mono text-[#e3bb93]">
                        Uploading directly to Supabase Storage...
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="rounded-full bg-[#202530] p-2.5 text-[#9a6a3e] text-lg">
                        ☁️
                      </div>
                      <p className="mt-2 text-xs font-medium text-white">
                        Click to upload or drag & drop image
                      </p>
                      <p className="mt-1 text-[0.68rem] text-neutral-400">
                        Uploads directly to Supabase Storage (JPEG, PNG, WebP, AVIF up to 10MB)
                      </p>
                    </>
                  )}
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFileUpload(e.target.files[0]);
                  }
                }}
                className="hidden"
              />

              {uploadError && (
                <p className="mt-2 text-xs text-red-400">{uploadError}</p>
              )}
            </div>
          )}

          {/* ── JEWELLERY & WEDDING ITEMS FORM ── */}
          {(table === "jewellery_items" || table === "wedding_jewellery_items") && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-neutral-400 font-mono">
                    Product Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.code || ""}
                    onChange={(e) => handleChange("code", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-2 text-sm text-white focus:border-[#9a6a3e] focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-neutral-400 font-mono">
                    Category *
                  </label>
                  <select
                    value={formData.category || (table === "jewellery_items" ? "occasion" : "bride")}
                    onChange={(e) => handleChange("category", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-2 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                  >
                    {table === "jewellery_items" ? (
                      <>
                        <option value="occasion">Occasion Jewellery</option>
                        <option value="daily">Daily Jewellery</option>
                        <option value="baby">Baby Jewellery</option>
                        <option value="cocktail">Cocktail Jewellery</option>
                      </>
                    ) : (
                      <>
                        <option value="bride">Bridal Collection</option>
                        <option value="groom">Groom Collection</option>
                        <option value="engagement">Engagement Collection</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-neutral-400 font-mono">
                  Title / Piece Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Royal Nizam Basra Pearl & Syndicate Polki Choker"
                  value={formData.title || ""}
                  onChange={(e) => handleChange("title", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-2 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                />
              </div>

              {/* Specifications Sub-section */}
              <div className="rounded-xl border border-[#262c36] bg-[#161a22] p-4 space-y-4">
                <p className="text-xs font-mono uppercase tracking-wider text-[#9a6a3e]">
                  Material & Craftsmanship Specification
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-neutral-400">Metal Type</label>
                    <select
                      value={formData.metal_type || "Gold"}
                      onChange={(e) => handleChange("metal_type", e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3 py-1.5 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                    >
                      <option value="Gold">Gold</option>
                      <option value="Platinum">Platinum</option>
                      <option value="Silver">Silver</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-neutral-400">Gold Quality / Purity</label>
                    <input
                      type="text"
                      placeholder="22kt"
                      value={formData.gold_quality || ""}
                      onChange={(e) => handleChange("gold_quality", e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-1.5 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-neutral-400">Gross Weight (Grams)</label>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="78.40"
                      value={formData.gross_weight_g ?? ""}
                      onChange={(e) => handleChange("gross_weight_g", e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-1.5 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-neutral-400">Net Weight (Grams)</label>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="71.20"
                      value={formData.net_weight_g ?? ""}
                      onChange={(e) => handleChange("net_weight_g", e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-1.5 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-neutral-400">Stones / Gemstones</label>
                  <input
                    type="text"
                    placeholder="e.g. Uncut Syndicate Polkies, South Sea Pearls, Zambian Emeralds"
                    value={formData.stones || ""}
                    onChange={(e) => handleChange("stones", e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-1.5 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
              </div>

              {/* Status Toggle */}
              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={Boolean(formData.is_active)}
                  onChange={(e) => handleChange("is_active", e.target.checked)}
                  className="h-4 w-4 rounded border-neutral-700 bg-neutral-800 text-[#9a6a3e] focus:ring-[#9a6a3e]"
                />
                <label htmlFor="is_active" className="text-sm text-white font-medium">
                  Active (Visible on public catalogue)
                </label>
              </div>
            </>
          )}

          {/* ── NEWS FORM ── */}
          {table === "news" && (
            <>
              <div>
                <label className="block text-xs uppercase tracking-wider text-neutral-400 font-mono">
                  Headline / Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Archival Heritage Showcase: Rare Nizam-Era Polki"
                  value={formData.title || ""}
                  onChange={(e) => handleChange("title", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-2 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-neutral-400 font-mono">
                    Category *
                  </label>
                  <select
                    value={formData.category || "Exhibition"}
                    onChange={(e) => handleChange("category", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-2 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                  >
                    <option value="Exhibition">Exhibition</option>
                    <option value="Bridal Atelier">Bridal Atelier</option>
                    <option value="Atelier Journal">Atelier Journal</option>
                    <option value="Heritage">Heritage</option>
                    <option value="Announcement">Announcement</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-neutral-400 font-mono">
                    Dispatch Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.date || ""}
                    onChange={(e) => handleChange("date", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-2 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-neutral-400 font-mono">
                  Lead Summary (Excerpt) *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="A private curation of closed-setting syndicate polki..."
                  value={formData.summary || ""}
                  onChange={(e) => handleChange("summary", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-2 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-neutral-400 font-mono">
                  Full Article Body (Optional)
                </label>
                <textarea
                  rows={4}
                  placeholder="Detailed dispatch notes from the workshop and curators..."
                  value={formData.body || ""}
                  onChange={(e) => handleChange("body", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-2 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="published"
                  checked={Boolean(formData.published)}
                  onChange={(e) => handleChange("published", e.target.checked)}
                  className="h-4 w-4 rounded border-neutral-700 bg-neutral-800 text-[#9a6a3e] focus:ring-[#9a6a3e]"
                />
                <label htmlFor="published" className="text-sm text-white font-medium">
                  Published (Visible on news dispatches)
                </label>
              </div>
            </>
          )}

          {/* ── FOUNDERS FORM ── */}
          {table === "founders" && (
            <>
              <div>
                <label className="block text-xs uppercase tracking-wider text-neutral-400 font-mono">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Mr. Anil Kumar Kasaraneni"
                  value={formData.name || ""}
                  onChange={(e) => handleChange("name", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-2 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-neutral-400 font-mono">
                    Rank / Standing *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Executive Director"
                    value={formData.rank || ""}
                    onChange={(e) => handleChange("rank", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-2 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-neutral-400 font-mono">
                    Role / Office *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Director of Sales & Marketing"
                    value={formData.role || ""}
                    onChange={(e) => handleChange("role", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-2 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-neutral-400 font-mono">
                  Biography & Office Note *
                </label>
                <textarea
                  required
                  rows={4}
                  value={formData.body || ""}
                  onChange={(e) => handleChange("body", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-2 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                />
              </div>
            </>
          )}

          {/* ── BRANCHES FORM ── */}
          {table === "branches" && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-neutral-400 font-mono">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Hyderabad"
                    value={formData.city || ""}
                    onChange={(e) => handleChange("city", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-2 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-neutral-400 font-mono">
                    Kind / Salon Type *
                  </label>
                  <select
                    value={formData.kind || "Main flagship store"}
                    onChange={(e) => handleChange("kind", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-2 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                  >
                    <option value="Main flagship store">Main flagship store</option>
                    <option value="Store">Store</option>
                    <option value="Office and consultation">Office and consultation</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-neutral-400 font-mono">
                  Salon Title / Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Hyderabad Flagship Palace Salon"
                  value={formData.name || ""}
                  onChange={(e) => handleChange("name", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-2 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-neutral-400 font-mono">
                  Full Street Address *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Plot No. 775-F, Road No. 45, Jubilee Hills, Hyderabad..."
                  value={formData.address || ""}
                  onChange={(e) => handleChange("address", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-2 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-neutral-400 font-mono">
                    Contact Phone
                  </label>
                  <input
                    type="text"
                    placeholder="+91 98490 00000"
                    value={formData.phone || ""}
                    onChange={(e) => handleChange("phone", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-2 text-sm text-white focus:border-[#9a6a3e] focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-neutral-400 font-mono">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="hyderabad@vasundharadiamondroof.com"
                    value={formData.email || ""}
                    onChange={(e) => handleChange("email", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-2 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-neutral-400 font-mono">
                    Salon Timings
                  </label>
                  <input
                    type="text"
                    placeholder="10:30 AM – 8:30 PM (Mon – Sun)"
                    value={formData.timings || ""}
                    onChange={(e) => handleChange("timings", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-2 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-neutral-400 font-mono">
                    Google Maps Link
                  </label>
                  <input
                    type="url"
                    placeholder="https://maps.google.com/..."
                    value={formData.map_link || ""}
                    onChange={(e) => handleChange("map_link", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-2 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="is_active_branch"
                  checked={Boolean(formData.is_active ?? true)}
                  onChange={(e) => handleChange("is_active", e.target.checked)}
                  className="h-4 w-4 rounded border-neutral-700 bg-neutral-800 text-[#9a6a3e] focus:ring-[#9a6a3e]"
                />
                <label htmlFor="is_active_branch" className="text-sm text-white font-medium">
                  Active (Displayed in store locator & concierge)
                </label>
              </div>
            </>
          )}

          {/* ── ENQUIRIES FORM ── */}
          {table === "item_enquiries" && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-neutral-400 font-mono">
                    Client Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name || ""}
                    onChange={(e) => handleChange("name", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-2 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-neutral-400 font-mono">
                    Enquiry Status
                  </label>
                  <select
                    value={formData.status || "new"}
                    onChange={(e) => handleChange("status", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3 py-2 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                  >
                    <option value="new">New (Pending)</option>
                    <option value="contacted">Contacted</option>
                    <option value="closed">Closed / Concluded</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-neutral-400 font-mono">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={formData.phone || ""}
                    onChange={(e) => handleChange("phone", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-2 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-neutral-400 font-mono">
                    Email
                  </label>
                  <input
                    type="email"
                    value={formData.email || ""}
                    onChange={(e) => handleChange("email", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-2 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-neutral-400 font-mono">
                  Message / Client Notes
                </label>
                <textarea
                  rows={3}
                  value={formData.message || ""}
                  onChange={(e) => handleChange("message", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-2 text-sm text-white focus:border-[#9a6a3e] focus:outline-none"
                />
              </div>
            </>
          )}

          {/* Footer Action Buttons */}
          <div className="flex items-center justify-end gap-3 border-t border-[#212630] pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm text-neutral-300 hover:bg-[#1f242d] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving || isUploading}
              className="rounded-lg bg-[#9a6a3e] px-5 py-2 text-sm font-medium text-white hover:bg-[#855931] disabled:opacity-50 transition-colors shadow-md"
            >
              {isSaving ? "Saving..." : isEditing ? "Save Changes" : "Create Record"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
