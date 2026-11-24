"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { BRANCHES } from "@/data/branches";
import {
  ALL_TIME_SLOTS,
  BOOKING_STATUSES,
  VIEWING_TYPES,
  normaliseIndianMobile,
  todayInIndia,
} from "@/data/privateViewing";

/* Tables with no photograph to upload. */
const NO_IMAGE_TABLES = ["item_enquiries", "private_viewings", "founders"];

const resolveImageUrl = (img) => {
  if (!img) return "";
  if (img.startsWith("http://") || img.startsWith("https://") || img.startsWith("/")) {
    return img;
  }
  return `/photos/web/full/${img}.webp`;
};

export function RecordModal({
  isOpen,
  onClose,
  onSave,
  table,
  record,
  isSaving,
  readOnly = false,
}) {
  const [formData, setFormData] = useState({});
  const [error, setError] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadName, setUploadName] = useState("");
  const [uploadError, setUploadError] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  /* Which photograph the preview has finished drawing, or failed to. Until
     it matches the current one, the preview shows it is still loading. */
  const [previewStatus, setPreviewStatus] = useState({ src: null, state: "loading" });
  const fileInputRef = useRef(null);
  /* Bumped by every upload and every change of record. An upload that comes
     back after a newer one, or after the dialog moved to another record, is
     dropped instead of writing its photograph into the wrong form. */
  const uploadSeq = useRef(0);

  useEffect(() => {
    uploadSeq.current += 1;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsUploading(false);
    setUploadName("");
    if (record) {
      setFormData({
        ...record,
        features: Array.isArray(record.features) ? record.features.join("\n") : (record.features || ""),
      });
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
          location: "Jubilee Hills Salon, Hyderabad",
          address: "",
          start_date: new Date().toISOString().split("T")[0],
          end_date: new Date().toISOString().split("T")[0],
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
          timings: "10:30 AM to 8:30 PM (Mon to Sun)",
          image: "",
          is_active: true,
        });
      } else if (table === "founders") {
        setFormData({
          name: "",
          rank: "Executive Director",
          role: "Director of Operations",
          body: "",
          is_active: true,
        });
      } else if (table === "achievements") {
        setFormData({
          title: "",
          subtitle: "",
          highlight: String(new Date().getFullYear()),
          description: "",
          image: "",
          is_active: true,
        });
      } else if (table === "schemes") {
        setFormData({
          title: "",
          slug: "",
          tagline: "",
          badge: "",
          description: "",
          duration_months: 10,
          monthly_amount: "",
          bonus_benefit: "",
          features: "",
          terms_summary: "",
          enquiry_button_label: "Enquire about this plan",
          image: "",
          sort_order: 1,
          is_active: true,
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
      } else if (table === "private_viewings") {
        setFormData({
          branch_id: BRANCHES[0].id,
          name: "",
          phone: "",
          preferred_date: todayInIndia(),
          preferred_time: "",
          viewing_type: VIEWING_TYPES[0],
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

    const seq = ++uploadSeq.current;
    setIsUploading(true);
    setUploadName(file.name);
    setUploadError(null);

    try {
      const data = new FormData();
      data.append("file", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: data,
      });

      // A proxy's error page is not JSON; say the upload failed, not "Unexpected token".
      const json = await res.json().catch(() => ({}));
      if (seq !== uploadSeq.current) return;
      if (!res.ok || json.error) {
        throw new Error(json.error || "Failed to upload image to Supabase Storage");
      }

      // Store the Supabase Storage public CDN URL into record
      handleChange("image", json.url);
    } catch (err) {
      if (seq !== uploadSeq.current) return;
      setUploadError(err.message || "Upload failed");
    } finally {
      if (seq === uploadSeq.current) setIsUploading(false);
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
    if (readOnly) return;
    setError(null);

    // Auto-derive fields behind the scenes to maintain clean professional data:
    const payload = { ...formData };

    if (table === "jewellery_items" || table === "wedding_jewellery_items") {
      if (!payload.plate_no) {
        payload.plate_no = (payload.code || "01").replace(/[^0-9]/g, "").slice(-2) || "01";
      }
      if (!payload.alt) {
        payload.alt = `${payload.title || "Jewellery piece"}, Vasundhara Diamond Roof`;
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

    if (table === "schemes") {
      if (!payload.slug) {
        payload.slug = (payload.title || "scheme")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
      }
      if (typeof payload.features === "string") {
        payload.features = payload.features
          .split("\n")
          .map((f) => f.trim())
          .filter(Boolean);
      }
    }

    if (table === "private_viewings") {
      /* The salon's name travels with its id, as the booking page stores it. */
      const branch = BRANCHES.find((b) => b.id === payload.branch_id);
      if (branch) payload.branch_city = branch.city;

      const phone = normaliseIndianMobile(payload.phone);
      if (!phone) {
        setError("Enter a 10-digit Indian mobile number.");
        return;
      }
      payload.phone = phone;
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

  /* The preview stays under a spinner from the moment a file is chosen until
     the new photograph has actually drawn — the upload takes a moment, and
     the hosted copy, often a 2 MB original, takes another to arrive. */
  const previewSrc = resolveImageUrl(formData.image);
  const previewState = previewStatus.src === previewSrc ? previewStatus.state : "loading";
  const previewBusy = isUploading || previewState === "loading";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#30251c]/45 backdrop-blur-md p-4 sm:p-6">
      <div className="relative w-full max-w-2xl rounded-2xl border border-[#d7c7af] bg-[#fbf6ec] p-6 shadow-2xl sm:p-8 text-[#35291f] animate-fadeIn">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#fbf6ec] pb-4">
          <div>
            <span className="text-[0.68rem] uppercase tracking-[0.22em] text-[#9a6a3e]">
              {table === "founders" ? "Leadership" : table.replace(/_/g, " ")}
            </span>
            <h2 className="text-xl font-medium text-[#35291f] tracking-tight">
              {readOnly
                ? "View Details"
                : isEditing
                ? table === "founders"
                  ? "Edit director profile"
                  : "Edit Item Details"
                : table === "founders"
                ? "Add director profile"
                : "Create New Item"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-[#786955] hover:bg-[#fbf6ec] hover:text-[#35291f] transition-colors"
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
          {readOnly && (
            <p className="rounded-lg border border-[#9a6a3e]/30 bg-[#9a6a3e]/10 px-3.5 py-2.5 text-xs text-[#35291f]">
              Submitted by the customer. These details can&apos;t be edited.
            </p>
          )}

          {/* One switch for every field below: a disabled fieldset disables
              all the inputs inside it. The text stays at full strength so a
              read-only enquiry is as easy to read as an editable one. */}
          <fieldset
            disabled={readOnly}
            className="m-0 min-w-0 space-y-4 border-0 p-0 [&_:is(input,select,textarea):disabled]:cursor-default [&_:is(input,select,textarea):disabled]:text-[#35291f] [&_:is(input,select,textarea):disabled]:opacity-100"
          >
          {/* ── IMAGE UPLOADER SECTION (Supabase Storage) ── */}
          {!NO_IMAGE_TABLES.includes(table) && !["achievements", "schemes"].includes(table) && (
            <div className="rounded-xl border border-[#d7c7af] bg-[#fbf6ec] p-4">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs uppercase tracking-wider text-[#786955]">
                  Piece Photography / Image
                </label>
                {isSupabaseImage && (
                  <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-950/40 px-2.5 py-0.5 text-[0.62rem] text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Supabase Storage Active
                  </span>
                )}
              </div>

              {/* Upload Zone / Preview */}
              {formData.image ? (
                <div className="flex items-center gap-4 rounded-xl border border-[#d7c7af] bg-[#1a1f28] p-3.5">
                  <div className="relative h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-xl border border-[#d7c7af] bg-[#141720] shadow-md">
                    {/* Keyed on the address, so a replaced photograph gets a
                        fresh element and its own load event. */}
                    <Image
                      key={previewSrc}
                      src={previewSrc}
                      alt="Uploaded image"
                      fill
                      className={`object-cover transition-opacity duration-300 ${
                        previewBusy ? "opacity-40" : "opacity-100"
                      }`}
                      unoptimized
                      onLoad={() => setPreviewStatus({ src: previewSrc, state: "loaded" })}
                      onError={() => setPreviewStatus({ src: previewSrc, state: "error" })}
                    />
                    {previewBusy && (
                      <div
                        role="status"
                        className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-black/55"
                      >
                        <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#9a6a3e] border-t-transparent" />
                        <span className="text-[0.6rem] uppercase tracking-wider text-[#795434]">
                          {isUploading ? "Uploading" : "Loading"}
                        </span>
                      </div>
                    )}
                    {!previewBusy && previewState === "error" && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/70 p-1.5 text-center text-[0.6rem] leading-tight text-red-300">
                        Could not load this photograph
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    {isUploading ? (
                      <>
                        <p className="text-sm font-medium text-[#795434] truncate">
                          Uploading new photograph…
                        </p>
                        <p className="mt-0.5 text-xs text-[#786955] truncate">{uploadName}</p>
                      </>
                    ) : (
                      <>
                        <p className="text-sm font-medium text-[#35291f] truncate">
                          {formData.image.split("/").pop()}
                        </p>
                        <p className="mt-0.5 text-xs text-[#786955] truncate">
                          {previewState === "loading" ? "Loading preview…" : formData.image}
                        </p>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded border border-[#d7c7af] bg-[#d7c7af] px-2.5 py-1.5 text-xs text-[#35291f] hover:text-[#35291f] transition-colors disabled:pointer-events-none disabled:opacity-40"
                    >
                      Replace
                    </button>
                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() => handleChange("image", "")}
                      className="rounded border border-red-900/40 bg-red-950/30 px-2.5 py-1.5 text-xs text-red-400 hover:text-red-200 transition-colors disabled:pointer-events-none disabled:opacity-40"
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
                  onClick={() => {
                    if (!isUploading) fileInputRef.current?.click();
                  }}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center transition-all ${
                    dragActive
                      ? "border-[#9a6a3e] bg-[#9a6a3e]/10"
                      : "border-[#d7c7af] hover:border-[#9a6a3e]/60 hover:bg-[#fbf6ec]"
                  }`}
                >
                  {isUploading ? (
                    <div role="status" className="flex flex-col items-center gap-2">
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#9a6a3e] border-t-transparent" />
                      <p className="text-xs text-[#795434]">
                        Uploading directly to Supabase Storage...
                      </p>
                      <p className="max-w-full truncate text-[0.68rem] text-[#786955]">{uploadName}</p>
                    </div>
                  ) : (
                    <>
                      <div className="rounded-full bg-[#fbf6ec] p-2.5 text-[#9a6a3e] text-lg">
                        ☁️
                      </div>
                      <p className="mt-2 text-xs font-medium text-[#35291f]">
                        Click to upload or drag & drop image
                      </p>
                      <p className="mt-1 text-[0.68rem] text-[#786955]">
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
                  const file = e.target.files?.[0];
                  // Cleared, so choosing the same file again still fires a change.
                  e.target.value = "";
                  if (file) handleFileUpload(file);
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
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Product Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.code || ""}
                    onChange={(e) => handleChange("code", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Category *
                  </label>
                  <select
                    value={formData.category || (table === "jewellery_items" ? "occasion" : "bridal")}
                    onChange={(e) => handleChange("category", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  >
                    <option value="bridal">Bridal</option>
                    <option value="occasion">Occasion</option>
                    <option value="pret">Pret</option>
                    {["bride", "groom", "engagement", "daily", "baby", "cocktail"].includes(formData.category) && (
                      <option value={formData.category}>{formData.category} (Legacy)</option>
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#786955]">
                  Title / Piece Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Royal Nizam Basra Pearl & Syndicate Polki Choker"
                  value={formData.title || ""}
                  onChange={(e) => handleChange("title", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                />
              </div>

              {/* Specifications Sub-section */}
              <div className="rounded-xl border border-[#d7c7af] bg-[#fbf6ec] p-4 space-y-4">
                <p className="text-xs uppercase tracking-wider text-[#9a6a3e]">
                  Material & Craftsmanship Specification
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#786955]">Metal Type</label>
                    <select
                      value={formData.metal_type || ""}
                      onChange={(e) => handleChange("metal_type", e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3 py-1.5 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                    >
                      <option value="">Not specified</option>
                      <option value="Gold">Gold</option>
                      <option value="Diamond">Diamond</option>
                      <option value="Platinum">Platinum</option>
                      <option value="Silver">Silver</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#786955]">Gold Quality / Purity</label>
                    <input
                      type="text"
                      placeholder="22kt"
                      value={formData.gold_quality || ""}
                      onChange={(e) => handleChange("gold_quality", e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-1.5 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#786955]">Gross Weight (Grams)</label>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="78.40"
                      value={formData.gross_weight_g ?? ""}
                      onChange={(e) => handleChange("gross_weight_g", e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-1.5 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#786955]">Net Weight (Grams)</label>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="71.20"
                      value={formData.net_weight_g ?? ""}
                      onChange={(e) => handleChange("net_weight_g", e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-1.5 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#786955]">Stones / Gemstones</label>
                  <input
                    type="text"
                    placeholder="e.g. Uncut Syndicate Polkies, South Sea Pearls, Zambian Emeralds"
                    value={formData.stones || ""}
                    onChange={(e) => handleChange("stones", e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-1.5 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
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
                  className="h-4 w-4 rounded border-[#d7c7af] bg-[#e9dcc6] text-[#9a6a3e] focus:ring-[#9a6a3e]"
                />
                <label htmlFor="is_active" className="text-sm text-[#35291f] font-medium">
                  Active (Visible on public catalogue)
                </label>
              </div>
            </>
          )}

          {/* ── NEWS FORM ── */}
          {table === "news" && (
            <>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#786955]">
                  Headline / Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Archival Heritage Showcase: Rare Nizam-Era Polki"
                  value={formData.title || ""}
                  onChange={(e) => handleChange("title", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Category *
                  </label>
                  <select
                    value={formData.category || "Exhibition"}
                    onChange={(e) => handleChange("category", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  >
                    <option value="Exhibition">Exhibition</option>
                    <option value="Bridal Atelier">Bridal Atelier</option>
                    <option value="Atelier Journal">Atelier Journal</option>
                    <option value="Heritage">Heritage</option>
                    <option value="Announcement">Announcement</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Dispatch Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.date || ""}
                    onChange={(e) => handleChange("date", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Venue / City Location
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Jubilee Hills Salon, Hyderabad"
                    value={formData.location || ""}
                    onChange={(e) => handleChange("location", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Full Venue Address
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Plot No. 1202, Road No. 36, Jubilee Hills"
                    value={formData.address || ""}
                    onChange={(e) => handleChange("address", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={formData.start_date || ""}
                    onChange={(e) => handleChange("start_date", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={formData.end_date || ""}
                    onChange={(e) => handleChange("end_date", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#786955]">
                  Lead Summary (Excerpt) *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="A private curation of closed-setting syndicate polki..."
                  value={formData.summary || ""}
                  onChange={(e) => handleChange("summary", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#786955]">
                  Full Article Body (Optional)
                </label>
                <textarea
                  rows={4}
                  placeholder="Detailed dispatch notes from the workshop and curators..."
                  value={formData.body || ""}
                  onChange={(e) => handleChange("body", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="published"
                  checked={Boolean(formData.published)}
                  onChange={(e) => handleChange("published", e.target.checked)}
                  className="h-4 w-4 rounded border-[#d7c7af] bg-[#e9dcc6] text-[#9a6a3e] focus:ring-[#9a6a3e]"
                />
                <label htmlFor="published" className="text-sm text-[#35291f] font-medium">
                  Published (Visible on news dispatches)
                </label>
              </div>
            </>
          )}

          {/* ── FOUNDERS / EXECUTORS FORM ── */}
          {table === "founders" && (
            <>
              {/* Appear / Hidden Visibility Status Toggle */}
              <div className="flex items-center justify-between rounded-xl border border-[#d7c7af] bg-[#fbf6ec] p-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs uppercase tracking-wider text-[#786955]">
                      Visibility Status:
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider ${
                        formData.is_active !== false
                          ? "border-emerald-500/40 bg-emerald-950/40 text-emerald-300"
                          : "border-[#d7c7af] bg-[#e9dcc6] text-[#786955]"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          formData.is_active !== false ? "bg-emerald-400" : "bg-neutral-500"
                        }`}
                      />
                      {formData.is_active !== false ? "Appear" : "Hidden"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#786955]">
                    {formData.is_active !== false
                      ? "This executor currently appears on the public website."
                      : "This executor is hidden from public view."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleChange("is_active", formData.is_active === false ? true : false)
                  }
                  className={`rounded-lg border px-3.5 py-2 text-xs font-medium uppercase tracking-wider transition-colors ${
                    formData.is_active !== false
                      ? "border-[#d7c7af] bg-[#fbf6ec] text-[#35291f] hover:border-red-500/50 hover:bg-red-950/30 hover:text-red-300"
                      : "border-emerald-500/50 bg-emerald-950/40 text-emerald-300 hover:bg-emerald-900/40"
                  }`}
                >
                  {formData.is_active !== false ? "Switch to Hidden" : "Switch to Appear"}
                </button>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#786955]">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Mr. Anil Kumar Kasaraneni"
                  value={formData.name || ""}
                  onChange={(e) => handleChange("name", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Rank / Standing *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Executive Director"
                    value={formData.rank || ""}
                    onChange={(e) => handleChange("rank", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Role / Office *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Director of Sales & Marketing"
                    value={formData.role || ""}
                    onChange={(e) => handleChange("role", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#786955]">
                  Biography & Office Note *
                </label>
                <textarea
                  required
                  rows={4}
                  value={formData.body || ""}
                  onChange={(e) => handleChange("body", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                />
              </div>
            </>
          )}

          {/* ── BRANCHES FORM ── */}
          {table === "branches" && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Hyderabad"
                    value={formData.city || ""}
                    onChange={(e) => handleChange("city", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Kind / Salon Type *
                  </label>
                  <select
                    value={formData.kind || "Main flagship store"}
                    onChange={(e) => handleChange("kind", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  >
                    <option value="Main flagship store">Main flagship store</option>
                    <option value="Store">Store</option>
                    <option value="Office and consultation">Office and consultation</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#786955]">
                  Salon Title / Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Hyderabad Flagship Palace Salon"
                  value={formData.name || ""}
                  onChange={(e) => handleChange("name", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#786955]">
                  Full Street Address *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Plot No. 775-F, Road No. 45, Jubilee Hills, Hyderabad..."
                  value={formData.address || ""}
                  onChange={(e) => handleChange("address", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Contact Phone
                  </label>
                  <input
                    type="text"
                    placeholder="+91 98490 00000"
                    value={formData.phone || ""}
                    onChange={(e) => handleChange("phone", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="hyderabad@vasundharadiamondroof.com"
                    value={formData.email || ""}
                    onChange={(e) => handleChange("email", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Salon Timings
                  </label>
                  <input
                    type="text"
                    placeholder="10:30 AM to 8:30 PM (Mon to Sun)"
                    value={formData.timings || ""}
                    onChange={(e) => handleChange("timings", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Google Maps Link
                  </label>
                  <input
                    type="url"
                    placeholder="https://maps.google.com/..."
                    value={formData.map_link || ""}
                    onChange={(e) => handleChange("map_link", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="is_active_branch"
                  checked={Boolean(formData.is_active ?? true)}
                  onChange={(e) => handleChange("is_active", e.target.checked)}
                  className="h-4 w-4 rounded border-[#d7c7af] bg-[#e9dcc6] text-[#9a6a3e] focus:ring-[#9a6a3e]"
                />
                <label htmlFor="is_active_branch" className="text-sm text-[#35291f] font-medium">
                  Active (Displayed in store locator & concierge)
                </label>
              </div>
            </>
          )}

          {/* ── ACHIEVEMENTS FORM ── */}
          {table === "achievements" && (
            <>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#786955]">
                  Achievement Title / Milestone *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Best Designer Jewellery Award"
                  value={formData.title || ""}
                  onChange={(e) => handleChange("title", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Highlight Metric / Badge *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 2019: the year, shown as the card's badge"
                    value={formData.highlight || ""}
                    onChange={(e) => handleChange("highlight", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Category / Subtitle *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Design Excellence"
                    value={formData.subtitle || ""}
                    onChange={(e) => handleChange("subtitle", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#786955]">
                  Short Description (Card Teaser) *
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Concise 1-2 sentence overview for the card..."
                  value={formData.description || ""}
                  onChange={(e) => handleChange("description", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#786955]">
                  Internal heritage notes (not displayed publicly)
                </label>
                <textarea
                  rows={4}
                  placeholder="Source notes and supporting historical details..."
                  value={formData.body || ""}
                  onChange={(e) => handleChange("body", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="is_active_achievement"
                  checked={Boolean(formData.is_active ?? true)}
                  onChange={(e) => handleChange("is_active", e.target.checked)}
                  className="h-4 w-4 rounded border-[#d7c7af] bg-[#e9dcc6] text-[#9a6a3e] focus:ring-[#9a6a3e]"
                />
                <label htmlFor="is_active_achievement" className="text-sm text-[#35291f] font-medium">
                  Active (Visible in Our Story milestones)
                </label>
              </div>
            </>
          )}

          {/* ── SCHEMES FORM ── */}
          {table === "schemes" && (
            <>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#786955]">
                  Scheme / Plan Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. VAJRAM Plan"
                  value={formData.title || ""}
                  onChange={(e) => handleChange("title", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Badge / Privilege Class
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Monthly purchase plan"
                    value={formData.badge || ""}
                    onChange={(e) => handleChange("badge", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Unique URL Slug (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. vajram"
                    value={formData.slug || ""}
                    onChange={(e) => handleChange("slug", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#786955]">
                  Tagline / Essence
                </label>
                <input
                  type="text"
                  placeholder="Short plan introduction"
                  value={formData.tagline || ""}
                  onChange={(e) => handleChange("tagline", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Duration (Months) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    required
                    placeholder="11"
                    value={formData.duration_months ?? 11}
                    onChange={(e) => handleChange("duration_months", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Contribution / advance amount *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ₹5,000 / ₹10,000 / ₹25,000 onwards"
                    value={formData.monthly_amount || ""}
                    onChange={(e) => handleChange("monthly_amount", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#786955]">
                  Bonus / Maturity Benefit *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 1 Full Month Bonus Contributed by Vasundhara on Maturity"
                  value={formData.bonus_benefit || ""}
                  onChange={(e) => handleChange("bonus_benefit", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#786955]">
                  Plan Description & Overview *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Detailed overview explaining how the scheme works and who it is best suited for..."
                  value={formData.description || ""}
                  onChange={(e) => handleChange("description", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#786955]">
                  Key Features & Advantages (One per line)
                </label>
                <textarea
                  rows={4}
                  placeholder="Enter verified benefits and redemption stages, one per line"
                  value={formData.features || ""}
                  onChange={(e) => handleChange("features", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm font-mono text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                />
                <p className="mt-1 text-[0.7rem] text-[#786955]">
                  Enter each feature on a separate line. They will be formatted as bullet points on the scheme page.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Enquiry Button Label
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Enroll in Swarna Nidhi"
                    value={formData.enquiry_button_label || ""}
                    onChange={(e) => handleChange("enquiry_button_label", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Display Sort Order
                  </label>
                  <input
                    type="number"
                    placeholder="1"
                    value={formData.sort_order ?? 1}
                    onChange={(e) => handleChange("sort_order", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#786955]">
                  Maturity Terms & Salon Redemption Notes
                </label>
                <textarea
                  rows={2}
                  placeholder="Redeemable across all flagship Vasundhara Salons upon maturity..."
                  value={formData.terms_summary || ""}
                  onChange={(e) => handleChange("terms_summary", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="is_active_scheme"
                  checked={Boolean(formData.is_active ?? true)}
                  onChange={(e) => handleChange("is_active", e.target.checked)}
                  className="h-4 w-4 rounded border-[#d7c7af] bg-[#e9dcc6] text-[#9a6a3e] focus:ring-[#9a6a3e]"
                />
                <label htmlFor="is_active_scheme" className="text-sm text-[#35291f] font-medium">
                  Active (Visible on public Schemes page)
                </label>
              </div>
            </>
          )}
          {table === "item_enquiries" && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Client Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name || ""}
                    onChange={(e) => handleChange("name", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Enquiry Status
                  </label>
                  <select
                    value={formData.status || "new"}
                    onChange={(e) => handleChange("status", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  >
                    <option value="new">New (Pending)</option>
                    <option value="contacted">Contacted</option>
                    <option value="closed">Closed / Concluded</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={formData.phone || ""}
                    onChange={(e) => handleChange("phone", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Email
                  </label>
                  <input
                    type="email"
                    value={formData.email || ""}
                    onChange={(e) => handleChange("email", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#786955]">
                  Message / Client Notes
                </label>
                <textarea
                  rows={3}
                  value={formData.message || ""}
                  onChange={(e) => handleChange("message", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                />
              </div>
            </>
          )}

          {/* ── PRIVATE VIEWINGS FORM ── */}
          {table === "private_viewings" && (
            <>
              {isEditing && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-4 py-3 text-xs">
                  <span className="text-[#795434]">{formData.reference}</span>
                  <span className="text-[#786955]">
                    Received{" "}
                    {formData.created_at
                      ? new Date(formData.created_at).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })
                      : "Not recorded"}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Guest Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name || ""}
                    onChange={(e) => handleChange("name", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Phone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={formData.phone || ""}
                    onChange={(e) => handleChange("phone", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Salon *
                  </label>
                  <select
                    value={formData.branch_id || BRANCHES[0].id}
                    onChange={(e) => handleChange("branch_id", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  >
                    {BRANCHES.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.city}, {b.kind}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Booking Status
                  </label>
                  <select
                    value={formData.status || "new"}
                    onChange={(e) => handleChange("status", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3 py-2 text-sm text-[#35291f] capitalize focus:border-[#9a6a3e] focus:outline-none"
                  >
                    {BOOKING_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Preferred Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.preferred_date || ""}
                    onChange={(e) => handleChange("preferred_date", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#786955]">
                    Preferred Time *
                  </label>
                  <select
                    required
                    value={formData.preferred_time || ""}
                    onChange={(e) => handleChange("preferred_time", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                  >
                    <option value="" disabled>
                      Select time
                    </option>
                    {ALL_TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#786955]">
                  Type of Viewing *
                </label>
                <select
                  value={formData.viewing_type || VIEWING_TYPES[0]}
                  onChange={(e) => handleChange("viewing_type", e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3 py-2 text-sm text-[#35291f] focus:border-[#9a6a3e] focus:outline-none"
                >
                  {VIEWING_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              {formData.piece && (
                <p className="text-xs text-[#786955]">
                  Booked from the piece:{" "}
                  <span className="text-[#35291f]">{formData.piece}</span>
                </p>
              )}
            </>
          )}

          </fieldset>
          {readOnly && record && (
            <div className="mt-5 rounded-lg border border-[#d7c7af] bg-[#fbf6ec] p-4">
              <label className="block text-sm text-[#35291f]">Request status
                <select value={formData.status || "new"} onChange={(event) => handleChange("status", event.target.value)} className="mt-2 w-full rounded-md border border-[#d7c7af] bg-[#fbf6ec] px-3 py-2">
                  {(table === "private_viewings" ? BOOKING_STATUSES : ["new", "contacted", "closed"]).map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
              </label>
              <button type="button" disabled={isSaving || formData.status === record.status} onClick={async () => {
                setError(null);
                try { await onSave({ status: formData.status }); onClose(); }
                catch (error) { setError(error.message); }
              }} className="admin-primary mt-3 rounded-md bg-[#9a6a3e] px-4 py-2 text-sm disabled:opacity-40">{isSaving ? "Saving…" : "Save status"}</button>
            </div>
          )}

          {/* Footer Action Buttons */}
          <div className="flex items-center justify-end gap-3 border-t border-[#fbf6ec] pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm text-[#35291f] hover:bg-[#fbf6ec] transition-colors"
            >
              {readOnly ? "Close" : "Cancel"}
            </button>
            {!readOnly && (
              <button
                type="submit"
                disabled={isSaving || isUploading}
                className="rounded-lg admin-primary bg-[#9a6a3e] px-5 py-2 text-sm font-medium text-[#35291f] hover:bg-[#855931] disabled:opacity-50 transition-colors shadow-md"
              >
                {isSaving
                  ? "Saving..."
                  : isUploading
                    ? "Uploading image…"
                    : isEditing
                      ? "Save Changes"
                      : "Create Record"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
