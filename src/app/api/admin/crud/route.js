import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getAdminSession } from "@/lib/adminAuth";
import { BRANCHES } from "@/data/branches";

const ALLOWED_TABLES = [
  "jewellery_items",
  "wedding_jewellery_items",
  "news",
  "founders",
  "branches",
  "item_enquiries",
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

// ── GET: Read records with search, filter, and pagination ──────────────
export async function GET(request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const table = searchParams.get("table");

  if (!table || !ALLOWED_TABLES.includes(table)) {
    return NextResponse.json(
      { error: `Invalid table: ${table}. Must be one of ${ALLOWED_TABLES.join(", ")}` },
      { status: 400 }
    );
  }

  const search = searchParams.get("search")?.trim();
  const category = searchParams.get("category");
  const status = searchParams.get("status");
  const limit = parseInt(searchParams.get("limit") || "100", 10);
  const page = parseInt(searchParams.get("page") || "1", 10);
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  try {
    const db = getSupabaseClient();
    let query = db.from(table).select("*", { count: "exact" });

    // Apply table-specific sort orders
    if (table === "item_enquiries") {
      query = query.order("created_at", { ascending: false });
    } else if (table === "news") {
      query = query.order("date", { ascending: false });
    } else {
      query = query.order("sort_order", { ascending: true });
    }

    // Category filter
    if (category && category !== "all") {
      query = query.eq("category", category);
    }

    // Status filter
    if (status && status !== "all") {
      if (table === "item_enquiries") {
        query = query.eq("status", status);
      } else if (table === "news") {
        query = query.eq("published", status === "published");
      } else if (table === "jewellery_items" || table === "wedding_jewellery_items" || table === "branches") {
        query = query.eq("is_active", status === "active");
      }
    }

    // Search query
    if (search) {
      if (table === "jewellery_items" || table === "wedding_jewellery_items") {
        query = query.or(`title.ilike.%${search}%,code.ilike.%${search}%,metal_type.ilike.%${search}%,stones.ilike.%${search}%`);
      } else if (table === "news") {
        query = query.or(`title.ilike.%${search}%,slug.ilike.%${search}%,summary.ilike.%${search}%`);
      } else if (table === "founders") {
        query = query.or(`name.ilike.%${search}%,role.ilike.%${search}%,rank.ilike.%${search}%`);
      } else if (table === "branches") {
        query = query.or(`city.ilike.%${search}%,name.ilike.%${search}%,address.ilike.%${search}%,phone.ilike.%${search}%`);
      } else if (table === "item_enquiries") {
        query = query.or(`name.ilike.%${search}%,item_code.ilike.%${search}%,phone.ilike.%${search}%,email.ilike.%${search}%`);
      }
    }

    query = query.range(from, to);

    const { data, count, error } = await query;

    if (error) throw error;

    return NextResponse.json({
      data: data || [],
      count: count || (data ? data.length : 0),
      page,
      limit,
    });
  } catch (err) {
    console.error(`[admin-crud] Error reading from ${table}:`, err);

    if (table === "branches") {
      const fallback = BRANCHES.map((b, i) => ({
        id: b.id,
        city: b.city,
        name: `Vasundhara ${b.city} Salon`,
        kind: b.kind,
        address: (b.lines || []).join("\n"),
        phone: "+91 98490 00000",
        email: "concierge@vasundharadiamondroof.com",
        hours: "10:30 AM – 8:00 PM (Daily)",
        image: b.image,
        alt: b.alt,
        is_active: true,
        sort_order: i + 1,
      }));
      return NextResponse.json({
        data: fallback,
        count: fallback.length,
        page: 1,
        limit,
      });
    }

    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// ── POST: Insert a new record ──────────────────────────────────────────
export async function POST(request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { table, record } = body;

    if (!table || !ALLOWED_TABLES.includes(table)) {
      return NextResponse.json({ error: "Invalid table specified" }, { status: 400 });
    }

    if (!record || typeof record !== "object") {
      return NextResponse.json({ error: "Invalid record data" }, { status: 400 });
    }

    // Clean up empty strings or cast numbers where appropriate
    const payload = { ...record };
    delete payload.id; // allow DB to gen_random_uuid()
    delete payload.created_at;
    delete payload.updated_at;

    if (payload.gross_weight_g !== undefined && payload.gross_weight_g !== "") {
      payload.gross_weight_g = parseFloat(payload.gross_weight_g) || null;
    }
    if (payload.net_weight_g !== undefined && payload.net_weight_g !== "") {
      payload.net_weight_g = parseFloat(payload.net_weight_g) || null;
    }
    if (payload.price_inr !== undefined && payload.price_inr !== "") {
      payload.price_inr = parseFloat(payload.price_inr) || null;
    }
    if (payload.sort_order !== undefined) {
      payload.sort_order = parseInt(payload.sort_order, 10) || 0;
    }

    const db = getSupabaseClient();
    const { data, error } = await db.from(table).insert(payload).select().single();

    if (error) throw error;

    return NextResponse.json({ success: true, data });
  } catch (err) {
    console.error("[admin-crud] Insert error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// ── PUT: Update an existing record ─────────────────────────────────────
export async function PUT(request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { table, id, updates } = body;

    if (!table || !ALLOWED_TABLES.includes(table)) {
      return NextResponse.json({ error: "Invalid table specified" }, { status: 400 });
    }

    if (!id) {
      return NextResponse.json({ error: "Missing record ID" }, { status: 400 });
    }

    const payload = { ...updates };
    delete payload.id;
    delete payload.created_at;
    delete payload.updated_at;

    if (payload.gross_weight_g !== undefined) {
      payload.gross_weight_g = payload.gross_weight_g === "" ? null : parseFloat(payload.gross_weight_g);
    }
    if (payload.net_weight_g !== undefined) {
      payload.net_weight_g = payload.net_weight_g === "" ? null : parseFloat(payload.net_weight_g);
    }
    if (payload.price_inr !== undefined) {
      payload.price_inr = payload.price_inr === "" ? null : parseFloat(payload.price_inr);
    }
    if (payload.sort_order !== undefined) {
      payload.sort_order = parseInt(payload.sort_order, 10) || 0;
    }

    const db = getSupabaseClient();
    const { data, error } = await db
      .from(table)
      .update(payload)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, data });
  } catch (err) {
    console.error("[admin-crud] Update error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// ── DELETE: Remove a record ───────────────────────────────────────────
export async function DELETE(request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    let table = searchParams.get("table");
    let id = searchParams.get("id");

    if (!id || !table) {
      try {
        const body = await request.json();
        table = table || body.table;
        id = id || body.id;
      } catch {
        // query param fallback
      }
    }

    if (!table || !ALLOWED_TABLES.includes(table)) {
      return NextResponse.json({ error: "Invalid table specified" }, { status: 400 });
    }

    if (!id) {
      return NextResponse.json({ error: "Missing record ID" }, { status: 400 });
    }

    const db = getSupabaseClient();
    const { error } = await db.from(table).delete().eq("id", id);

    if (error) throw error;

    return NextResponse.json({ success: true, id });
  } catch (err) {
    console.error("[admin-crud] Delete error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
