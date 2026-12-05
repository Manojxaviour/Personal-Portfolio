"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { getDB, getEnv } from "@/lib/cf";
import { COLOR_NAMES } from "@/lib/colors";
import { getResource, ICON_NAMES, SETTINGS_GROUPS, type Field } from "@/lib/resources";

export type FormState = { error?: string; ok?: string } | null;

const MAX_UPLOAD = 10 * 1024 * 1024;
const IMAGE_TYPES: Record<string, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  // SVG is left out on purpose: SVG files can contain scripts.
};

function clean(field: Field, raw: FormDataEntryValue | null): string | number | null {
  const v = typeof raw === "string" ? raw.trim() : "";
  switch (field.type) {
    case "checkbox":
      return raw === "on" || raw === "1" ? 1 : 0;
    case "number":
      return Number.isFinite(Number(v)) ? Math.round(Number(v)) : 0;
    case "category":
      return v && Number.isInteger(Number(v)) ? Number(v) : null;
    case "color":
      return (COLOR_NAMES as string[]).includes(v) ? v : "violet";
    case "icon":
      return ICON_NAMES.includes(v) ? v : "sparkle";
    case "url":
      if (v && !/^(https?:\/\/|mailto:|\/)/i.test(v)) throw new Error(`${field.label} must start with https://`);
      return v.slice(0, 1000);
    case "image":
      if (v && !/^(\/media\/|\/uploads\/|https:\/\/)/.test(v)) throw new Error(`${field.label} is not a valid image.`);
      return v;
    default:
      return v.slice(0, field.type === "textarea" ? 5000 : 500);
  }
}

/** Removes a file from R2 if it was uploaded through the CMS. */
async function deleteUpload(url: unknown) {
  if (typeof url !== "string" || !url.startsWith("/uploads/")) return;
  const env = await getEnv();
  await env.MEDIA.delete(url.slice("/uploads/".length));
}

export async function saveItem(resourceKey: string, id: number | null, _prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const r = getResource(resourceKey);
  if (!r) return { error: "Unknown content type." };

  const values: Record<string, string | number | null> = {};
  try {
    for (const f of r.fields) {
      values[f.name] = clean(f, form.get(f.name));
      if (f.required && (values[f.name] === "" || values[f.name] === null)) return { error: `${f.label} is required.` };
      if (f.thumbField) values[f.thumbField] = clean({ ...f, required: false }, form.get(f.thumbField));
    }
  } catch (e) {
    return { error: (e as Error).message };
  }

  const db = await getDB();
  const cols = Object.keys(values);
  try {
    if (id === null) {
      await db
        .prepare(`INSERT INTO ${r.table} (${cols.join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`)
        .bind(...cols.map((c) => values[c]))
        .run();
    } else {
      const old = await db.prepare(`SELECT * FROM ${r.table} WHERE id = ?`).bind(id).first<Record<string, unknown>>();
      if (!old) return { error: "This item no longer exists." };
      await db
        .prepare(`UPDATE ${r.table} SET ${cols.map((c) => `${c} = ?`).join(", ")} WHERE id = ?`)
        .bind(...cols.map((c) => values[c]), id)
        .run();
      // Clean up replaced uploads.
      for (const f of r.fields.filter((f) => f.type === "image")) {
        for (const col of [f.name, f.thumbField].filter(Boolean) as string[]) {
          if (old[col] !== values[col]) await deleteUpload(old[col]);
        }
      }
    }
  } catch (e) {
    const msg = String((e as Error).message);
    if (msg.includes("UNIQUE")) return { error: "Another item already uses that slug." };
    throw e;
  }

  revalidatePath("/", "layout");
  redirect(`/admin/${r.key}?saved=1`);
}

export async function deleteItem(resourceKey: string, id: number) {
  await requireAdmin();
  const r = getResource(resourceKey);
  if (!r) return;
  const db = await getDB();
  const old = await db.prepare(`SELECT * FROM ${r.table} WHERE id = ?`).bind(id).first<Record<string, unknown>>();
  if (!old) return;
  await db.prepare(`DELETE FROM ${r.table} WHERE id = ?`).bind(id).run();
  for (const f of r.fields.filter((f) => f.type === "image")) {
    await deleteUpload(old[f.name]);
    if (f.thumbField) await deleteUpload(old[f.thumbField]);
  }
  revalidatePath("/", "layout");
  redirect(`/admin/${r.key}?deleted=1`);
}

export async function togglePublished(resourceKey: string, id: number) {
  await requireAdmin();
  const r = getResource(resourceKey);
  if (!r || !r.fields.some((f) => f.name === "published")) return;
  const db = await getDB();
  await db.prepare(`UPDATE ${r.table} SET published = 1 - published WHERE id = ?`).bind(id).run();
  revalidatePath("/", "layout");
}

/** Swaps an item with its neighbour in the list order. */
export async function moveItem(resourceKey: string, id: number, direction: -1 | 1) {
  await requireAdmin();
  const r = getResource(resourceKey);
  if (!r) return;
  const db = await getDB();
  const { results } = await db.prepare(`SELECT id FROM ${r.table} ORDER BY sort_order, id`).all<{ id: number }>();
  const i = results.findIndex((x) => x.id === id);
  const j = i + direction;
  if (i < 0 || j < 0 || j >= results.length) return;
  [results[i], results[j]] = [results[j], results[i]];
  await db.batch(results.map((x, n) => db.prepare(`UPDATE ${r.table} SET sort_order = ? WHERE id = ?`).bind(n + 1, x.id)));
  revalidatePath("/", "layout");
}

export async function saveSettings(_prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const db = await getDB();
  const old = Object.fromEntries(
    (await db.prepare("SELECT key, value FROM settings").all<{ key: string; value: string }>()).results.map((r) => [r.key, r.value]),
  );
  const stmts = [];
  try {
    for (const g of SETTINGS_GROUPS) {
      for (const f of g.fields) {
        const v = String(clean(f, form.get(f.name)) ?? "");
        if (f.required && !v) return { error: `${f.label} is required.` };
        if (f.name === "meta_pixel_id" && v && !/^\d+$/.test(v)) return { error: "Meta Pixel ID must be numbers only." };
        if (f.type === "image" && old[f.name] !== v) await deleteUpload(old[f.name]);
        stmts.push(
          db.prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(f.name, v),
        );
      }
    }
  } catch (e) {
    return { error: (e as Error).message };
  }
  await db.batch(stmts);
  revalidatePath("/", "layout");
  return { ok: "Saved. Your site is updated." };
}

export async function markMessage(id: number, read: boolean) {
  await requireAdmin();
  const db = await getDB();
  await db.prepare("UPDATE messages SET is_read = ? WHERE id = ?").bind(read ? 1 : 0, id).run();
  revalidatePath("/admin", "layout");
}

export async function deleteMessage(id: number) {
  await requireAdmin();
  const db = await getDB();
  await db.prepare("DELETE FROM messages WHERE id = ?").bind(id).run();
  revalidatePath("/admin", "layout");
}

/**
 * Stores an image (already resized to WebP in the browser) in R2.
 * Returns the public URLs of the full image and its thumbnail.
 */
export async function uploadImage(form: FormData): Promise<{ url?: string; thumb?: string; error?: string }> {
  await requireAdmin();
  const env = await getEnv();
  const out: { url?: string; thumb?: string } = {};
  for (const name of ["file", "thumb"] as const) {
    const file = form.get(name);
    if (!(file instanceof File) || file.size === 0) continue;
    const ext = IMAGE_TYPES[file.type];
    if (!ext) return { error: "Please upload a JPG, PNG, WebP or GIF image." };
    if (file.size > MAX_UPLOAD) return { error: "That image is over 10 MB." };
    const key = `${crypto.randomUUID()}${name === "thumb" ? "-thumb" : ""}.${ext}`;
    await env.MEDIA.put(key, await file.arrayBuffer(), {
      httpMetadata: { contentType: file.type, cacheControl: "public, max-age=31536000, immutable" },
    });
    out[name === "file" ? "url" : "thumb"] = `/uploads/${key}`;
  }
  if (!out.url) return { error: "No image received." };
  return out;
}
