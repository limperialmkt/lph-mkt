import "server-only";
import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { recordEvent } from "./collab";
import { sql, transaction } from "./db";
import { HttpError } from "./http";
import {
  clip,
  isBriefCategory,
  isIsoDate,
  type BriefCategory,
  type BriefItem,
  type BriefNote,
  type BriefShowroom,
  type MorningBrief,
} from "./model";

function asText(value: unknown): string {
  return value == null ? "" : String(value);
}

export function briefTokenMatches(request: Request): boolean {
  const header = request.headers.get("authorization") ?? "";
  const match = /^Bearer\s+(\S+)$/i.exec(header.trim());
  if (!match) return false;
  const expected = process.env.MORNING_BRIEF_API_TOKEN?.trim() ?? "";
  if (!expected) return false;
  const left = createHash("sha256").update(match[1], "utf8").digest();
  const right = createHash("sha256").update(expected, "utf8").digest();
  return timingSafeEqual(left, right);
}

function readShowroom(value: unknown): BriefShowroom {
  const text = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (text === "lpl" || text === "limperial luxury") return "lpl";
  if (text === "lph" || text === "lp home") return "lph";
  if (text === "both" || text === "") return "both";
  throw new HttpError(400, "Tag an item as Limperial Luxury, LP Home, or Both.");
}

function safeHttpUrl(raw: unknown): string {
  const value = clip(raw, 500).trim();
  if (!value) return "";
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new HttpError(400, "Source links must be http or https.");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new HttpError(400, "Source links must be http or https.");
  }
  return url.toString();
}

function readItem(raw: unknown, index: number): Omit<BriefItem, "id"> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new HttpError(400, "Each brief item must be an object.");
  const item = raw as Record<string, unknown>;
  if (!isBriefCategory(item.category)) throw new HttpError(400, "Each item needs a category.");
  const title = clip(item.title, 200).replace(/\s+/g, " ").trim();
  if (!title) throw new HttpError(400, "Each item needs a headline.");
  const publishedOn = clip(item.publishedOn, 10).trim();
  if (publishedOn && !isIsoDate(publishedOn)) throw new HttpError(400, "Use a real publish date.");
  return {
    category: item.category,
    title,
    summary: clip(item.summary, 600).trim(),
    takeaway: clip(item.takeaway, 600).trim(),
    showroom: readShowroom(item.showroom),
    publishedOn,
    sourceUrl: safeHttpUrl(item.sourceUrl),
    sourceLabel: clip(item.sourceLabel, 120).replace(/\s+/g, " ").trim(),
    ...(index < 0 ? {} : {}),
  };
}

function mapItem(row: Record<string, unknown>): BriefItem {
  const category = asText(row.category);
  return {
    id: asText(row.id),
    category: isBriefCategory(category) ? category : "trends",
    title: asText(row.title),
    summary: asText(row.summary),
    takeaway: asText(row.takeaway),
    showroom: (asText(row.showroom) || "both") as BriefShowroom,
    publishedOn: asText(row.published_on).slice(0, 10),
    sourceUrl: asText(row.source_url),
    sourceLabel: asText(row.source_label),
  };
}

function mapNote(row: Record<string, unknown>): BriefNote {
  return {
    id: asText(row.id),
    authorName: asText(row.author_name),
    body: asText(row.body),
    createdAt: asText(row.created_at),
  };
}

export async function listBriefDates(): Promise<{ dates: string[]; latest: string | null }> {
  const rows = await sql<{ brief_date: string }>(
    "select brief_date::text as brief_date from morning_briefs order by brief_date desc",
  );
  const dates = rows.map((row) => asText(row.brief_date).slice(0, 10));
  return { dates, latest: dates[0] ?? null };
}

export async function loadBrief(date: string): Promise<MorningBrief | null> {
  if (!isIsoDate(date)) throw new HttpError(400, "Choose a valid date.");
  const rows = await sql<{ brief_date: string; summary: string }>(
    "select brief_date::text as brief_date, summary from morning_briefs where brief_date = $1",
    [date],
  );
  if (!rows[0]) return null;
  const [items, notes] = await Promise.all([
    sql("select * from morning_brief_items where brief_date = $1 order by sort_order, id", [date]),
    sql("select id, author_name, body, created_at::text as created_at from morning_brief_notes where brief_date = $1 order by created_at", [date]),
  ]);
  return {
    date: asText(rows[0].brief_date).slice(0, 10),
    summary: asText(rows[0].summary),
    items: items.map(mapItem),
    notes: notes.map(mapNote),
  };
}

export async function upsertBrief(body: Record<string, unknown>): Promise<MorningBrief> {
  const date = clip(body.date, 10);
  if (!isIsoDate(date)) throw new HttpError(400, "Choose a valid date.");
  const summary = clip(body.summary, 600).trim();
  if (!Array.isArray(body.items)) throw new HttpError(400, "Send the day's items.");
  if (body.items.length > 40) throw new HttpError(400, "A brief can hold up to 40 items.");
  const items = body.items.map((item, index) => ({ ...readItem(item, index), sort: index }));
  const actor = typeof body.actorName === "string" ? body.actorName.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60) : "";
  const existing = await sql("select brief_date from morning_briefs where brief_date = $1", [date]);
  await transaction(async (query) => {
    await query(
      `insert into morning_briefs (brief_date, summary) values ($1, $2)
       on conflict (brief_date) do update set summary = excluded.summary, updated_at = now()`,
      [date, summary],
    );
    await query("delete from morning_brief_items where brief_date = $1", [date]);
    for (const item of items) {
      await query(
        `insert into morning_brief_items
          (id, brief_date, category, title, summary, takeaway, showroom, published_on, source_url, source_label, sort_order)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          `bi-${randomUUID()}`,
          date,
          item.category,
          item.title,
          item.summary,
          item.takeaway,
          item.showroom,
          item.publishedOn || null,
          item.sourceUrl,
          item.sourceLabel,
          item.sort,
        ],
      );
    }
  });
  const saved = await loadBrief(date);
  if (!saved) throw new HttpError(500, "Could not save that brief.");
  const when = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );
  await recordEvent({
    kind: "edit",
    actor: actor || "Morning Brief",
    showroom: "both",
    summary: `${existing[0] ? "Updated" : "Published"} the Morning Brief for ${when}`,
  });
  return saved;
}

export async function deleteBrief(date: string): Promise<void> {
  if (!isIsoDate(date)) throw new HttpError(400, "Choose a valid date.");
  const rows = await sql<{ brief_date: string }>("delete from morning_briefs where brief_date = $1 returning brief_date::text", [date]);
  if (!rows[0]) throw new HttpError(404, "No brief on that date.");
  const when = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );
  await recordEvent({ kind: "edit", actor: "Morning Brief", showroom: "both", summary: `Removed the Morning Brief for ${when}` });
}

export async function addBriefNote(date: string, author: string, body: string): Promise<void> {
  if (!isIsoDate(date)) throw new HttpError(400, "Choose a valid date.");
  const text = body.replace(/\u0000/g, "").trim();
  if (text.length < 1 || text.length > 2000) throw new HttpError(400, "Write a note of up to 2000 characters.");
  const owned = await sql("select brief_date from morning_briefs where brief_date = $1", [date]);
  if (!owned[0]) throw new HttpError(404, "No brief on that date.");
  await sql("insert into morning_brief_notes (id, brief_date, author_name, body) values ($1, $2, $3, $4)", [
    randomUUID(),
    date,
    author,
    text,
  ]);
  const when = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );
  await recordEvent({
    kind: "edit",
    actor: author,
    showroom: "both",
    summary: `Added a note on the Morning Brief for ${when}`,
  });
}

export async function searchBriefs(queryText: string): Promise<{ date: string; title: string; summary: string; showroom: BriefShowroom }[]> {
  const needle = `%${queryText.replace(/[\\%_]/g, "\\$&")}%`;
  const rows = await sql(
    `select brief_date::text as brief_date, title, summary, showroom
     from morning_brief_items
     where title ilike $1 escape '\\' or summary ilike $1 escape '\\' or takeaway ilike $1 escape '\\'
     order by brief_date desc, sort_order
     limit 8`,
    [needle],
  );
  return rows.map((row) => ({
    date: asText(row.brief_date).slice(0, 10),
    title: asText(row.title),
    summary: asText(row.summary),
    showroom: (asText(row.showroom) || "both") as BriefShowroom,
  }));
}

export type { BriefCategory };
