import { contentRoot } from "@/lib/contentRoot";
import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { CATALOGUE, normalizeCategory, CATEGORY_LABEL } from "@/data/jewelleryCatalogue";

const FILES = {
  jewellery_items: "jewellery-store.json",
  wedding_jewellery_items: "wedding-jewellery-store.json",
  news: "news-store.json",
  founders: "founders-store.json",
  branches: "branches-store.json",
  achievements: "achievements-store.json",
  schemes: "schemes-store.json",
  item_enquiries: "enquiries-store.json",
  private_viewings: "private-viewings-store.json",
};

export const hasAdminDatabase = () => Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
);

export function catalogueRecords(table) {
  return CATALOGUE.filter((item) =>
    (normalizeCategory(item.category) === "bridal") === (table === "wedding_jewellery_items")
  ).map((item, index) => ({
    id: item.code,
    code: item.code,
    plate_no: item.id,
    category: normalizeCategory(item.category),
    title: `${CATEGORY_LABEL[normalizeCategory(item.category)]} archive`,
    alt: "Jewellery from the Vasundhara Diamond Roof photographic archive",
    image: item.image,
    is_active: true,
    sort_order: index + 1,
  }));
}

function recordPath(table) {
  if (!FILES[table]) throw new Error("Unknown record collection");
  return path.join(contentRoot(), "src", "data", FILES[table]);
}

export async function readLocalRecords(table, fallback = []) {
  try {
    const data = JSON.parse(await fs.readFile(recordPath(table), "utf8"));
    if (!Array.isArray(data)) throw new Error("The record store is invalid.");
    return data;
  } catch (error) {
    if (error.code === "ENOENT") return fallback;
    throw error;
  }
}

const writes = new Map();

export async function updateLocalRecords(table, fallback, update) {
  const previous = writes.get(table) || Promise.resolve();
  const task = previous.catch(() => {}).then(async () => {
    const records = await readLocalRecords(table, fallback);
    const result = await update(records);
    const file = recordPath(table);
    const temporary = `${file}.${randomUUID()}.tmp`;
    try {
      await fs.writeFile(temporary, JSON.stringify(records, null, 2), "utf8");
      await fs.rename(temporary, file);
    } finally {
      await fs.rm(temporary, { force: true });
    }
    return result;
  });
  writes.set(table, task);
  try {
    return await task;
  } finally {
    if (writes.get(table) === task) writes.delete(table);
  }
}

export async function addLocalRecord(table, record) {
  return updateLocalRecords(table, [], (records) => {
    const saved = { ...record, id: randomUUID(), status: "new", created_at: new Date().toISOString() };
    records.push(saved);
    return saved;
  });
}
