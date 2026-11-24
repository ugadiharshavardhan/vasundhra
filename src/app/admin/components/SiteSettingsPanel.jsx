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
  "mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-sm text-[#35291f] placeholder-[#978670] focus:border-[#9a6a3e] focus:outline-none";
const LABEL = "block text-xs font-display font-medium tracking-wide text-[#35291f]";
const HINT = "mt-1 text-[0.68rem] text-[#786955]";

const CONTACT = [
  { key: "phone", label: "Phone number", type: "tel", hint: "Shown on the contact page and given out by the chat assistant." },
  { key: "whatsapp", label: "WhatsApp number", type: "tel", hint: "With country code. Used for general collection enquiries; purchase plans use the brochure’s dedicated contact." },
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
    where: "Homepage and Our Story · Family photograph",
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
    const frame = requestAnimationFrame(() => load());
    return () => cancelAnimationFrame(frame);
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
      onToast?.("Site settings saved. The website is updated.");
    } catch (err) {
      setError(err.message);
      onToast?.(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-3 text-[#786955]">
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

      <Section title="Homepage background video" note="Upload an MP4 or WebM, or paste a direct HTTPS video link. Preview it here, then select Save settings to update the homepage.">
        <div className="grid gap-5 md:grid-cols-2">
          <MediaField label="Background video" kind="video" value={values.hero_video} fallback={defaults.hero_video} onChange={(src) => set("hero_video", src)} poster={values.hero_poster || defaults.hero_poster} allowReset />
          <MediaField label="Poster image" kind="image" value={values.hero_poster} fallback={defaults.hero_poster} onChange={(src) => set("hero_poster", src)} allowReset />
        </div>
        <p className="mt-4 text-xs leading-relaxed text-[#645340]">The poster is visible while the film loads. For faster playback, use a compressed clip around 540p or 720p.</p>
      </Section>

      <Section title="Homepage headings" note="Blank fields use the house defaults.">
        <div className="grid gap-5 md:grid-cols-2">
          {[["hero_title", "Opening title"], ["hero_subtitle", "Opening subtitle"], ["collections_heading", "Collection films heading"]].map(([key, label]) => (
            <label key={key} className={LABEL}>{label}
              <input value={values[key] ?? ""} placeholder={defaults[key]} onChange={(event) => set(key, event.target.value)} className={INPUT} />
            </label>
          ))}
        </div>
      </Section>
      <Section title="Collection films" note="The three films shown together on the homepage.">
        <div className="grid gap-5 md:grid-cols-2">
          {[["bridal", "Bridal"], ["pret", "Prêt"], ["occasion", "Occasion"]].map(([key, label]) => (
            <div key={key} className="space-y-4 rounded-lg border border-[#d7c7af] p-4">
              <MediaField label={label + " film"} kind="video" value={values[key + "_video"]} fallback={defaults[key + "_video"]} onChange={(src) => set(key + "_video", src)} />
              <MediaField label={label + " poster"} kind="image" value={values[key + "_poster"]} fallback={defaults[key + "_poster"]} onChange={(src) => set(key + "_poster", src)} />
            </div>
          ))}
        </div>
      </Section>
      <Section title="Our Story" note="The heritage introduction and craftsmanship film are shared with the public story page. Manage director names and designations in Our Story · Directors.">
        <div className="grid gap-5 md:grid-cols-2">
          {[["heritage_heading", "Heritage heading"], ["craftsmanship_heading", "Craftsmanship heading"]].map(([key, label]) => (
            <label key={key} className={LABEL}>{label}
              <input value={values[key] ?? ""} placeholder={defaults[key]} onChange={(event) => set(key, event.target.value)} className={INPUT} />
            </label>
          ))}
          <label className={LABEL + " md:col-span-2"}>Heritage introduction
            <textarea rows={3} value={values.heritage_description ?? ""} placeholder={defaults.heritage_description} onChange={(event) => set("heritage_description", event.target.value)} className={INPUT} />
          </label>
          <MediaField label="Craftsmanship film" kind="video" value={values.craftsmanship_video} fallback={defaults.craftsmanship_video} onChange={(src) => set("craftsmanship_video", src)} />
          <MediaField label="Craftsmanship film poster" kind="image" value={values.craftsmanship_poster} fallback={defaults.craftsmanship_poster} onChange={(src) => set("craftsmanship_poster", src)} />
        </div>
      </Section>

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

      {/* ── Background Music ────────────────────────────────────────── */}
      <Section
        title="Atmospheric House Music"
        note="Customise the soundtrack that plays when visitors click the 'Music' button in the site navigation."
      >
        <MusicField
          value={values.music_url}
          fallback={defaults.music_url || "/our-story/vasundharamusic.mp3"}
          onChange={(src) => set("music_url", src)}
          onError={(message) => onToast?.(message, "error")}
        />
      </Section>

      {/* ── the save bar ────────────────────────────────────────────────── */}
      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#d7c7af] bg-[#f2e8d7]/95 px-4 py-3.5 backdrop-blur-md sm:-mx-8 sm:px-8">
        <p className="text-[0.7rem] text-[#786955]">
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
            className="rounded-md px-3.5 py-2 text-xs text-[#786955] transition-colors hover:bg-[#e9dcc6] hover:text-[#35291f] disabled:pointer-events-none disabled:opacity-40"
          >
            Discard changes
          </button>
          <button
            type="submit"
            disabled={!dirty || saving}
            className="rounded-md admin-primary bg-[#9a6a3e] px-4 py-2 text-xs font-medium text-[#35291f] shadow-xs transition-colors hover:bg-[#83572e] disabled:opacity-40"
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
    <section className="rounded-xl border border-[#d7c7af] bg-[#fbf6ec] p-5 shadow-xl sm:p-6">
      <header className="mb-5 border-b border-[#fbf6ec] pb-3">
        <h2 className="font-display text-sm font-medium tracking-wide text-[#795434]">{title}</h2>
        <p className="mt-0.5 text-xs text-[#786955]">{note}</p>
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
    <div className="rounded-lg border border-[#d7c7af] bg-[#fbf6ec] p-4">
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
            <p className="text-xs text-[#795434]">{uploading ? "Uploading…" : "Loading photograph…"}</p>
          </div>
        )}
        <span className="absolute left-2 top-2 rounded-full border border-[#d7c7af] bg-[#e9dcc6] px-2 py-0.5 text-[0.62rem] text-[#35291f]">
          {isOriginal ? "Original photograph" : "New photograph"}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="rounded-md border border-[#d7c7af] bg-[#d7c7af] px-3 py-1.5 text-xs text-[#35291f] transition-colors hover:border-[#9a6a3e] hover:text-[#35291f] disabled:opacity-50"
        >
          {isOriginal ? "Upload new photograph" : "Replace photograph"}
        </button>
        {!isOriginal && (
          <button
            type="button"
            disabled={uploading}
            onClick={() => onChange("")}
            className="rounded-md px-3 py-1.5 text-xs text-[#786955] transition-colors hover:bg-[#e9dcc6] hover:text-[#35291f]"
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

function MusicField({ value, fallback, onChange, onError }) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const shown = value || fallback;
  const isDefault = !value || value === fallback;

  const handleUpload = async (file) => {
    if (!file) return;
    const isAudio = file.type.startsWith("audio/") || file.name.toLowerCase().endsWith(".mp3");
    if (!isAudio) {
      onError("Please choose an audio file (.mp3, .wav, .m4a, or .ogg).");
      return;
    }
    if (file.size > 35 * 1024 * 1024) {
      onError("The audio file is over the 35 MB limit.");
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
      onError(err.message || "Failed to upload MP3 file.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="rounded-lg border border-[#d7c7af] bg-[#fbf6ec] p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <p className={LABEL}>Active Soundtrack File or URL</p>
          <p className={HINT}>
            Streams when visitors tap &quot;Music&quot; in the masthead. Supports external links or uploaded MP3s.
          </p>
        </div>
        <span className="self-start rounded-full border border-[#d7c7af] bg-[#e9dcc6] px-2.5 py-0.5 text-[0.68rem] text-[#795434]">
          {isDefault ? "Default Anthem" : "Custom Soundtrack"}
        </span>
      </div>

      <div className="mt-4">
        <label className="block text-xs uppercase tracking-wider text-[#786955]">
          Paste MP3 Link or Local Path
        </label>
        <div className="mt-1.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <input
            type="text"
            placeholder="/our-story/vasundharamusic.mp3 or https://..."
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            className="flex-1 rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-3.5 py-2 text-xs sm:text-sm text-[#35291f] placeholder-[#978670] focus:border-[#9a6a3e] focus:outline-none"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-2 rounded-lg border border-[#d7c7af] bg-[#d7c7af] px-4 py-2 text-xs font-medium text-[#35291f] transition-colors hover:border-[#9a6a3e] hover:bg-[#d7c7af] disabled:opacity-50 shrink-0"
          >
            {uploading ? (
              <>
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#9a6a3e] border-t-transparent" />
                <span>Uploading MP3…</span>
              </>
            ) : (
              <>
                <span>📁 Upload MP3 from Computer</span>
              </>
            )}
          </button>
          {!isDefault && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="rounded-lg px-3 py-2 text-xs text-[#786955] transition-colors hover:bg-[#e9dcc6] hover:text-[#35291f] shrink-0"
            >
              Reset to Default
            </button>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*,.mp3,.wav,.ogg,.m4a"
          className="hidden"
          onChange={(e) => handleUpload(e.target.files?.[0])}
        />
        <p className={HINT}>
          Enter an MP3 link (e.g., https://example.com/audio.mp3) or click the upload button to choose a local file.
        </p>
      </div>

      {shown && (
        <div className="mt-4 rounded-lg border border-[#d7c7af] bg-[#fbf6ec] p-3.5 sm:p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[0.7rem] uppercase tracking-wider text-[#795434] font-medium">
              Audio Preview Player:
            </p>
            <span className="text-[0.68rem] text-[#786955] truncate max-w-[18rem]">
              {shown}
            </span>
          </div>
          <audio
            controls
            src={shown}
            className="w-full h-10 rounded"
          />
        </div>
      )}
    </div>
  );
}


function MediaField({ label, kind, value, fallback, onChange, poster, allowReset = false }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const shown = value?.trim() || fallback;
  async function upload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.set("file", file);
      const response = await fetch("/api/admin/upload", { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Upload failed");
      onChange(result.url);
    } catch (error) {
      setError(error.message);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }
  return (
    <div>
      <label className={LABEL}>{label}
        <input value={value ?? ""} placeholder={fallback} disabled={uploading} onChange={(event) => onChange(event.target.value)} className={INPUT} />
      </label>
      <label className="mt-2 block text-xs text-[#795434]">Upload {kind === "video" ? "MP4 or WebM" : "an image"}
        <input type="file" accept={kind === "video" ? "video/mp4,video/webm" : "image/*"} disabled={uploading} onChange={upload} className="mt-2 block w-full text-xs" />
      </label>
      {uploading && <p role="status" className={HINT}>Uploading…</p>}
      {error && <p role="alert" className="mt-2 text-xs text-red-700">{error}</p>}
      {allowReset && value?.trim() && (
        <button type="button" disabled={uploading} onClick={() => { setError(""); onChange(""); }} className="mt-2 min-h-9 text-xs text-[#795434] underline underline-offset-4">
          Use default {kind === "video" ? "video" : "poster"}
        </button>
      )}
      {kind === "video" && <video key={shown} controls muted playsInline preload="none" src={shown} poster={poster} aria-label={`${label} preview`} className="mt-3 max-h-48 w-full rounded-lg bg-[#e9dcc6]" />}
    </div>
  );
}
