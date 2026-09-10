"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

/* Site Settings — the one row of public.site_settings, as a form.
   ══════════════════════════════════════════════════════════════════════

   Not a table of records like the other sections: there is exactly one set
   of contact details and one of each photograph, so it opens straight onto
   the form, and "Save" writes the row through /api/admin/settings, which
   also refreshes the live site.

   Every field shows the site's current value as its placeholder, so a
   blank field says what the site will print instead: contact details fall
   back to the house defaults, a blank social link is simply not shown. */

const INPUT =
  "mt-1.5 w-full rounded-lg border border-[#262c36] bg-[#181c24] px-3.5 py-2 text-sm text-white placeholder-neutral-600 focus:border-[#9a6a3e] focus:outline-none";
const LABEL = "block text-xs font-display font-medium tracking-wide text-neutral-300";
const HINT = "mt-1 text-[0.68rem] text-neutral-500";

const CONTACT = [
  { key: "phone", label: "Phone number", type: "tel", hint: "Shown on the contact page and given out by the chat assistant." },
  { key: "whatsapp", label: "WhatsApp number", type: "tel", hint: "With country code. Every WhatsApp button on the site opens this number." },
  { key: "email", label: "Email address", type: "email", hint: "Shown on the contact and privacy pages." },
];

const SOCIAL = [
  { key: "instagram_url", label: "Instagram" },
  { key: "facebook_url", label: "Facebook" },
  { key: "youtube_url", label: "YouTube" },
  { key: "pinterest_url", label: "Pinterest" },
];

const PHOTOS = [
  {
    key: "family_photo",
    altKey: "family_photo_alt",
    label: "Family photograph",
    where: "Our Story page — The Family",
  },
  {
    key: "veena_photo",
    altKey: "veena_photo_alt",
    label: "Veena photograph",
    where: "Home page — The House",
  },
];

export function SiteSettingsPanel({ onToast }) {
  const router = useRouter();
  const [values, setValues] = useState(null);
  const [saved, setSaved] = useState(null);
  const [defaults, setDefaults] = useState({});
  const [updatedAt, setUpdatedAt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/settings", { cache: "no-store" });
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      const json = await res.json();
      if (!res.ok || json.error) throw new Error(json.error || "Could not load settings");
      setValues(json.data);
      setSaved(json.data);
      setDefaults(json.defaults || {});
      setUpdatedAt(json.updated_at);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    load();
  }, [load]);

  const dirty =
    values && saved && Object.keys(values).some((key) => (values[key] ?? "") !== (saved[key] ?? ""));

  const set = (key, value) => setValues((current) => ({ ...current, [key]: value }));

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings: values }),
      });
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      const json = await res.json();
      if (!res.ok || json.error) throw new Error(json.error || "Save failed");
      setValues(json.data);
      setSaved(json.data);
      setUpdatedAt(json.updated_at);
      onToast?.("Site settings saved — the website is updated.");
    } catch (err) {
      setError(err.message);
      onToast?.(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-3 text-neutral-400">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#9a6a3e] border-t-transparent" />
        <p className="text-xs uppercase tracking-widest">Loading site settings…</p>
      </div>
    );
  }

  if (!values) {
    return (
      <div className="rounded-xl border border-red-900/50 bg-red-950/20 p-6 text-sm text-red-300">
        <p>{error || "Could not load site settings."}</p>
        <button
          type="button"
          onClick={load}
          className="mt-4 rounded-md border border-red-800/60 px-3 py-1.5 text-xs text-red-200 hover:bg-red-950/50"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="mx-auto max-w-4xl space-y-6 pb-24">
      {error && (
        <div className="rounded-lg border border-red-500/40 bg-red-950/40 p-3 text-xs text-red-300">
          {error}
        </div>
      )}

      {/* ── contact ─────────────────────────────────────────────────────── */}
      <Section title="Contact details" note="How customers reach the house.">
        <div className="grid gap-5 md:grid-cols-3">
          {CONTACT.map((field) => (
            <div key={field.key}>
              <label htmlFor={`s-${field.key}`} className={LABEL}>
                {field.label}
              </label>
              <input
                id={`s-${field.key}`}
                type={field.type}
                inputMode={field.type === "tel" ? "tel" : undefined}
                value={values[field.key] ?? ""}
                placeholder={defaults[field.key] || ""}
                onChange={(e) => set(field.key, e.target.value)}
                className={INPUT}
              />
              <p className={HINT}>{field.hint}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* ── social ──────────────────────────────────────────────────────── */}
      <Section title="Social media" note="Shown as icons in the footer. Leave a link blank to hide that icon.">
        <div className="grid gap-5 sm:grid-cols-2">
          {SOCIAL.map((field) => (
            <div key={field.key}>
              <label htmlFor={`s-${field.key}`} className={LABEL}>
                {field.label}
              </label>
              <input
                id={`s-${field.key}`}
                type="url"
                inputMode="url"
                value={values[field.key] ?? ""}
                placeholder={defaults[field.key] || `https://www.${field.label.toLowerCase()}.com/…`}
                onChange={(e) => set(field.key, e.target.value)}
                className={INPUT}
              />
            </div>
          ))}
        </div>
      </Section>

      {/* ── photographs ─────────────────────────────────────────────────── */}
      <Section title="Photographs" note="Upload a new photograph to replace the one on the site.">
        <div className="grid gap-5 md:grid-cols-2">
          {PHOTOS.map((photo) => (
            <PhotoField
              key={photo.key}
              altKey={photo.altKey}
              label={photo.label}
              where={photo.where}
              value={values[photo.key]}
              alt={values[photo.altKey]}
              fallback={defaults[photo.key]}
              fallbackAlt={defaults[photo.altKey]}
              onChange={(src) => set(photo.key, src)}
              onAltChange={(text) => set(photo.altKey, text)}
              onError={(message) => onToast?.(message, "error")}
            />
          ))}
        </div>
      </Section>

      {/* ── the save bar ────────────────────────────────────────────────── */}
      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#1e232b] bg-[#0c0e12]/95 px-4 py-3.5 backdrop-blur-md sm:-mx-8 sm:px-8">
        <p className="text-[0.7rem] text-neutral-500">
          {dirty
            ? "You have unsaved changes."
            : updatedAt
              ? `Last saved ${new Date(updatedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}`
              : "Not saved yet."}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!dirty || saving}
            onClick={() => setValues(saved)}
            className="rounded-md px-3.5 py-2 text-xs text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-white disabled:pointer-events-none disabled:opacity-40"
          >
            Discard changes
          </button>
          <button
            type="submit"
            disabled={!dirty || saving}
            className="rounded-md bg-[#9a6a3e] px-4 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[#83572e] disabled:opacity-40"
          >
            {saving ? "Saving…" : "Save settings"}
          </button>
        </div>
      </div>
    </form>
  );
}

function Section({ title, note, children }) {
  return (
    <section className="rounded-xl border border-[#222731] bg-[#14171d] p-5 shadow-xl sm:p-6">
      <header className="mb-5 border-b border-[#212630] pb-3">
        <h2 className="font-display text-sm font-medium tracking-wide text-[#e3bb93]">{title}</h2>
        <p className="mt-0.5 text-xs text-neutral-500">{note}</p>
      </header>
      {children}
    </section>
  );
}

/* One photograph: what the site shows now, a way to upload a replacement
   (through the dashboard's existing /api/admin/upload), a way back to the
   original, and the alt text a screen reader says in its place. */
function PhotoField({
  altKey,
  label,
  where,
  value,
  alt,
  fallback,
  fallbackAlt,
  onChange,
  onAltChange,
  onError,
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  /* Which photograph the preview has finished drawing. The spinner stays
     until it is the one now shown: an upload returns before the new copy
     has arrived, and the frame would otherwise sit blank meanwhile. */
  const [drawn, setDrawn] = useState(null);
  const shown = value || fallback;
  const isOriginal = !value || value === fallback;
  const busy = uploading || Boolean(shown && drawn !== shown);

  const upload = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      onError("Choose an image file (JPEG, PNG, WebP or AVIF).");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      onError("That image is over the 10 MB limit.");
      return;
    }

    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.error) throw new Error(json.error || "Upload failed");
      onChange(json.url);
    } catch (err) {
      onError(err.message || "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="rounded-lg border border-[#262c36] bg-[#161a22] p-4">
      <div className="flex items-baseline justify-between gap-3">
        <p className={LABEL}>{label}</p>
        <p className="text-[0.65rem] text-[#9a6a3e]">{where}</p>
      </div>

      <div className="relative mt-3 aspect-[3/2] w-full overflow-hidden rounded-md border border-neutral-800 bg-neutral-900">
        {shown && (
          <Image
            key={shown}
            src={shown}
            alt={alt || fallbackAlt || label}
            fill
            sizes="(min-width: 768px) 26rem, 90vw"
            className="object-cover"
            unoptimized={shown.startsWith("http")}
            onLoad={() => setDrawn(shown)}
            // A broken address is not left spinning forever.
            onError={() => setDrawn(shown)}
          />
        )}
        {busy && (
          <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/70">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#9a6a3e] border-t-transparent" />
            <p className="text-xs text-[#e3bb93]">{uploading ? "Uploading…" : "Loading photograph…"}</p>
          </div>
        )}
        <span className="absolute left-2 top-2 rounded-full border border-white/10 bg-black/60 px-2 py-0.5 text-[0.62rem] text-neutral-200">
          {isOriginal ? "Original photograph" : "New photograph"}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="rounded-md border border-[#333a47] bg-[#222733] px-3 py-1.5 text-xs text-neutral-200 transition-colors hover:border-[#9a6a3e] hover:text-white disabled:opacity-50"
        >
          {isOriginal ? "Upload new photograph" : "Replace photograph"}
        </button>
        {!isOriginal && (
          <button
            type="button"
            disabled={uploading}
            onClick={() => onChange("")}
            className="rounded-md px-3 py-1.5 text-xs text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-white"
          >
            Use original
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => upload(e.target.files?.[0])}
        />
      </div>

      <label htmlFor={`s-${altKey}`} className={`${LABEL} mt-4`}>
        Description (alt text)
      </label>
      <input
        id={`s-${altKey}`}
        type="text"
        value={alt ?? ""}
        placeholder={fallbackAlt || ""}
        onChange={(e) => onAltChange(e.target.value)}
        className={INPUT}
      />
      <p className={HINT}>Read aloud by screen readers in place of the photograph.</p>
    </div>
  );
}
