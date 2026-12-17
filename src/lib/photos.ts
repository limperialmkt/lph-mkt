import "server-only";
import { randomUUID } from "node:crypto";
import { recordEvent, subjectLine } from "./collab";
import { sql } from "./db";
import { HttpError } from "./http";
import { PHOTO_MAX_BYTES } from "./model";

const TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function detectPhoto(bytes: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | null {
  if (bytes.length < 12 || bytes.length > PHOTO_MAX_BYTES) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

export function bytesFrom(value: unknown): Buffer | null {
  if (Buffer.isBuffer(value)) return value;
  if (value instanceof Uint8Array) return Buffer.from(value);
  if (value instanceof ArrayBuffer) return Buffer.from(value);
  if (typeof value === "string" && value.length >= 16) {
    const hex = value.startsWith("\\x") ? value.slice(2) : value;
    if (/^[0-9a-fA-F]+$/.test(hex) && hex.length % 2 === 0) return Buffer.from(hex, "hex");
  }
  return null;
}

export async function readPostPhoto(postId: string): Promise<{ type: string; bytes: Buffer } | null> {
  const rows = await sql<{ content_type: string; bytes: unknown }>(
    "select content_type, bytes from post_photos where post_id = $1",
    [postId],
  );
  const row = rows[0];
  if (!row || !TYPES.has(row.content_type)) return null;
  const bytes = bytesFrom(row.bytes);
  if (!bytes || !detectPhoto(bytes)) return null;
  return { type: row.content_type, bytes };
}

export async function savePostPhoto(postId: string, bytes: Uint8Array, type: string, actor: string): Promise<void> {
  if (!TYPES.has(type)) throw new HttpError(400, "Use a JPG, PNG, or WebP photo.");
  const existing = await sql<{ id: string }>("select id from posts where id = $1", [postId]);
  if (!existing[0]) throw new HttpError(404, "That post is gone.");
  const prior = await sql<{ post_id: string }>("select post_id from post_photos where post_id = $1", [postId]);
  await sql(
    `insert into post_photos (post_id, content_type, bytes, updated_at)
     values ($1, $2, $3, now())
     on conflict (post_id) do update
     set content_type = excluded.content_type, bytes = excluded.bytes, updated_at = now()`,
    [postId, type, Buffer.from(bytes)],
  );
  await sql("insert into activity (id, post_id, actor_name, summary) values ($1, $2, $3, $4)", [
    randomUUID(),
    postId,
    actor,
    prior[0] ? "replaced the product photo" : "added a product photo",
  ]);
  const post = await sql<{ brand_id: string; product_name: string; theme: string }>(
    "select brand_id, product_name, theme from posts where id = $1",
    [postId],
  );
  await recordEvent({
    kind: "edit",
    actor,
    showroom: post[0]?.brand_id ?? "",
    summary: `${prior[0] ? "Replaced" : "Uploaded"} a product photo for ${subjectLine(post[0]?.product_name ?? "", post[0]?.theme ?? "")}`,
  });
}

export async function deletePostPhoto(postId: string, actor: string): Promise<void> {
  const existing = await sql<{ id: string }>("select id from posts where id = $1", [postId]);
  if (!existing[0]) throw new HttpError(404, "That post is gone.");
  const removed = await sql<{ post_id: string }>("delete from post_photos where post_id = $1 returning post_id", [postId]);
  if (!removed[0]) return;
  await sql("insert into activity (id, post_id, actor_name, summary) values ($1, $2, $3, $4)", [
    randomUUID(),
    postId,
    actor,
    "removed the product photo",
  ]);
  const post = await sql<{ brand_id: string; product_name: string; theme: string }>(
    "select brand_id, product_name, theme from posts where id = $1",
    [postId],
  );
  await recordEvent({
    kind: "edit",
    actor,
    showroom: post[0]?.brand_id ?? "",
    summary: `Removed a product photo from ${subjectLine(post[0]?.product_name ?? "", post[0]?.theme ?? "")}`,
  });
}
