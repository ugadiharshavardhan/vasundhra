import { contentRoot } from "@/lib/contentRoot";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getAdminSession } from "@/lib/adminAuth";
import fs from "node:fs/promises";
import path from "node:path";

const BUCKET_NAME = "jewellery-images";
const MAX_FILE_SIZE = 35 * 1024 * 1024; // 35MB for audio / high-res photos
const ALLOWED_MIME_TYPES = [
  "video/mp4",
  "video/webm",
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/ogg",
  "audio/aac",
  "audio/m4a",
  "audio/x-m4a",
];

function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error("Supabase credentials not configured in environment.");
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function POST(request) {
  // 1. Session verification
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || typeof file === "string") {
      return NextResponse.json(
        { error: "No file provided. Please upload an image or audio file." },
        { status: 400 }
      );
    }

    // 2. File validation
    const fileType = file.type || (file.name.endsWith(".mp3") ? "audio/mpeg" : "");
    if (!ALLOWED_MIME_TYPES.includes(fileType)) {
      return NextResponse.json(
        {
          error: `Unsupported file format (${file.type}). Allowed formats: Images (JPEG, PNG, WebP, AVIF, GIF) Audio (MP3, WAV, OGG, M4A), or Video (MP4, WebM).`,
        },
        { status: 400 }
      );
    }

    if (file.size > (fileType.startsWith("video/") ? 120 * 1024 * 1024 : MAX_FILE_SIZE)) {
      return NextResponse.json(
        { error: "File exceeds the upload limit of 35MB for images and audio or 120MB for films." },
        { status: 400 }
      );
    }

    // 3. Generate clean sanitized filename
    const ext = file.name.split(".").pop()?.toLowerCase() || "webp";
    const cleanBase = file.name
      .replace(/\.[^/.]+$/, "")
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .toLowerCase();
    const fileName = `${Date.now()}_${cleanBase}.${ext}`;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    let publicUrl = null;
    let filePath = null;

    // 4. Try Supabase Storage first
    try {
      const supabase = getSupabaseClient();

      // Ensure bucket exists (best-effort)
      try {
        const { data: bucket, error: bucketError } = await supabase.storage.getBucket(BUCKET_NAME);
        if (bucketError || !bucket) {
          await supabase.storage.createBucket(BUCKET_NAME, {
            public: true,
            allowedMimeTypes: ALLOWED_MIME_TYPES,
            fileSizeLimit: 120 * 1024 * 1024,
          });
        }
      } catch {
        // bucket might already exist or permission restricted
      }

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(fileName, buffer, {
          contentType: file.type,
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from(BUCKET_NAME)
        .getPublicUrl(uploadData.path);

      publicUrl = urlData.publicUrl;
      filePath = uploadData.path;
    } catch (storageErr) {
      console.warn("[upload] Supabase storage upload failed, saving to local public/uploads:", storageErr.message);
      // Fallback: save to local /public/uploads directory
      const localDir = path.join(contentRoot(), "public", "uploads");
      await fs.mkdir(localDir, { recursive: true });
      await fs.writeFile(path.join(localDir, fileName), buffer);
      publicUrl = `/uploads/${fileName}`;
      filePath = `uploads/${fileName}`;
    }

    return NextResponse.json({
      success: true,
      url: publicUrl,
      path: filePath,
      name: file.name,
      size: file.size,
    });
  } catch (err) {
    console.error("[upload] Error uploading image:", err);
    return NextResponse.json(
      { error: err.message || "Failed to upload image." },
      { status: 500 }
    );
  }
}
