import "server-only";
import { randomUUID } from "node:crypto";
import { recordEvent, subjectLine } from "./collab";
import { sql, transaction } from "./db";
import { ensureCalendarSeed } from "./january-2027";
import { HttpError } from "./http";
import type { ParsedFile, ParsedMonth, ParsedProduct } from "./sheet";
import {
  BRANDS,
  CATALOG_KINDS,
  ROLE_SLOTS,
  blankRoles,
  clip,
  defaultRoles,
  isIsoDate,
  isStatus,
  isVideoFormat,
  metricsFor,
  monthKey,
  parsePlatforms,
  type MonthStrategy,
  periodBounds,
  visibleNote,
  type ActivityItem,
  type BrandId,
  type CalendarPayload,
  type CatalogKind,
  type CatalogLists,
  type CatalogTerm,
  type Comment,
  type MonthSummary,
  type Platform,
  type Post,
  type PostInput,
  type Product,
  type PulsePost,
  type RoleAssignments,
  type RoleSlot,
  type Status,
  type TeamMember,
} from "./model";

type Query = <T = Record<string, unknown>>(text: string, params?: unknown[]) => Promise<T[]>;

const ROLE_COLUMNS: Record<RoleSlot, string> = {
  content: "content_member_id",
  shoot: "shoot_member_id",
  edit: "edit_member_id",
  product: "product_member_id",
  talent: "talent_member_id",
  boost: "boost_member_id",
};

const POST_FIELDS = `id, brand_id, month_id, post_date::text as post_date, title, theme, pillar, platforms, format,
              product_name, image_links, design_direction, tone_note, caption_khmer, caption_english, hashtags,
              status, boost, boost_objective, content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id, boost_member_id,
              updated_by, updated_at::text as updated_at,
              (select updated_at::text from post_photos where post_photos.post_id = posts.id) as photo_updated_at`;

export type PostPatch = Omit<Partial<PostInput>, "roles"> & { roles?: Partial<RoleAssignments> };

function asText(value: unknown): string {
  return value == null ? "" : String(value);
}

function mapRoles(row: Record<string, unknown>): RoleAssignments {
  return {
    content: asText(row.content_member_id),
    shoot: asText(row.shoot_member_id),
    edit: asText(row.edit_member_id),
    product: asText(row.product_member_id),
    talent: asText(row.talent_member_id),
    boost: asText(row.boost_member_id),
  };
}

function mapPost(row: Record<string, unknown>, comments: Comment[], activity: ActivityItem[]): Post {
  const status = asText(row.status);
  return {
    id: asText(row.id),
    brandId: asText(row.brand_id) as BrandId,
    monthId: asText(row.month_id),
    postDate: asText(row.post_date).slice(0, 10),
    title: asText(row.title),
    theme: asText(row.theme),
    pillar: asText(row.pillar),
    platforms: parsePlatforms(asText(row.platforms)),
    format: asText(row.format),
    productName: asText(row.product_name),
    imageLinks: asText(row.image_links),
    designDirection: asText(row.design_direction),
    toneNote: asText(row.tone_note),
    captionKhmer: asText(row.caption_khmer),
    captionEnglish: asText(row.caption_english),
    hashtags: asText(row.hashtags),
    status: isStatus(status) ? status : "Planned",
    boost: row.boost === true || row.boost === "t" || row.boost === "true",
    boostObjective: asText(row.boost_objective),
    roles: mapRoles(row),
    updatedBy: asText(row.updated_by),
    updatedAt: asText(row.updated_at),
    photoUpdatedAt: asText(row.photo_updated_at),
    comments,
    activity,
  };
}

function mapProduct(row: Record<string, unknown>): Product {
  return {
    id: asText(row.id),
    role: asText(row.role),
    usedOn: asText(row.used_on),
    code: "",
    name: asText(row.name),
    className: asText(row.class_name),
    maker: asText(row.maker),
    sizeLabel: "",
    salesPrice: "",
    promotion: "",
    promoPrice: "",
    stockQty: "",
    agingDays: "",
    location: "",
    imageUrl: asText(row.image_url),
    notes: visibleNote(asText(row.notes)),
  };
}

async function rowsFor<T extends { post_id: string }>(table: "comments" | "activity", ids: string[]): Promise<T[]> {
  if (ids.length === 0) return [];
  const placeholders = ids.map((_, index) => `$${index + 1}`).join(", ");
  const time = table === "comments" ? "created_at" : "created_at";
  return sql<T>(
    `select id, post_id, ${table === "comments" ? "author_name, body" : "actor_name, summary"}, ${time}::text as created_at
     from ${table} where post_id in (${placeholders}) order by created_at, id`,
    ids,
  );
}

function parseStrategy(raw: string): MonthStrategy | null {
  if (!raw.trim()) return null;
  try {
    const value = JSON.parse(raw) as Partial<MonthStrategy>;
    if (!value || typeof value.headline !== "string") return null;
    const lines = (input: unknown) => (Array.isArray(input) ? input.filter((item): item is string => typeof item === "string") : []);
    const numbers = Array.isArray(value.keyNumbers)
      ? value.keyNumbers.filter(
          (item): item is { label: string; value: string } =>
            Boolean(item) && typeof item === "object" && typeof item.label === "string" && typeof item.value === "string",
        )
      : [];
    return {
      headline: value.headline,
      working: lines(value.working),
      dropped: lines(value.dropped),
      boostRule: typeof value.boostRule === "string" ? value.boostRule : "",
      boostPlan: typeof value.boostPlan === "string" ? value.boostPlan : "",
      tone: typeof value.tone === "string" ? value.tone : "",
      focus: lines(value.focus),
      keyNumbers: numbers,
    };
  } catch {
    return null;
  }
}

export async function loadBrandCalendar(brand: BrandId, monthId?: string): Promise<CalendarPayload> {
  await ensureCalendarSeed();
  const months = await sql<Record<string, unknown>>(
    `select m.id, m.title, m.year, m.month,
            (select count(*)::int from posts p where p.month_id = m.id and p.brand_id = m.brand_id) as post_count
     from months m
     where m.brand_id = $1
     order by m.year, m.month`,
    [brand],
  );
  const summaries: MonthSummary[] = months.map((row) => ({
    id: asText(row.id),
    title: asText(row.title),
    year: Number(row.year),
    month: Number(row.month),
    postCount: Number(row.post_count ?? 0),
  }));
  const chosen = monthId ? summaries.find((month) => month.id === monthId) ?? null : summaries[summaries.length - 1] ?? null;
  const [team, lists] = await Promise.all([listTeam(), listTerms(brand)]);
  if (!chosen) return { brand: BRANDS[brand], team, lists, months: summaries, month: null };

  const [themes, notes, postRows, productRows, strategyRows] = await Promise.all([
    sql<Record<string, unknown>>(
      "select id, label, summary from week_themes where month_id = $1 order by sort_order, id",
      [chosen.id],
    ),
    sql<Record<string, unknown>>(
      "select id, body from month_notes where month_id = $1 order by sort_order, id",
      [chosen.id],
    ),
    sql<Record<string, unknown>>(
      `select ${POST_FIELDS}
       from posts where brand_id = $1 and month_id = $2 order by post_date, id`,
      [brand, chosen.id],
    ),
    sql<Record<string, unknown>>(
      `select id, role, used_on, name, class_name, maker, image_url, notes
       from products where brand_id = $1 and month_id = $2 order by name`,
      [brand, chosen.id],
    ),
    sql<{ strategy: string }>("select strategy from months where id = $1", [chosen.id]),
  ]);
  const ids = postRows.map((row) => asText(row.id));
  const [commentRows, activityRows] = await Promise.all([
    rowsFor<{ id: string; post_id: string; author_name: string; body: string; created_at: string }>("comments", ids),
    rowsFor<{ id: string; post_id: string; actor_name: string; summary: string; created_at: string }>("activity", ids),
  ]);
  const comments = new Map<string, Comment[]>();
  for (const row of commentRows) {
    const list = comments.get(row.post_id) ?? [];
    list.push({ id: row.id, authorName: row.author_name, body: row.body, createdAt: row.created_at });
    comments.set(row.post_id, list);
  }
  const activity = new Map<string, ActivityItem[]>();
  for (const row of activityRows) {
    const list = activity.get(row.post_id) ?? [];
    list.push({ id: row.id, actorName: row.actor_name, summary: row.summary, createdAt: row.created_at });
    activity.set(row.post_id, list);
  }
  return {
    brand: BRANDS[brand],
    team,
    lists,
    months: summaries,
    month: {
      id: chosen.id,
      title: chosen.title,
      year: chosen.year,
      month: chosen.month,
      themes: themes.map((row) => ({ id: asText(row.id), label: asText(row.label), summary: visibleNote(asText(row.summary)) })),
      notes: notes
        .map((row) => ({ id: asText(row.id), body: visibleNote(asText(row.body)) }))
        .filter((note) => note.body),
      strategy: parseStrategy(asText(strategyRows[0]?.strategy)),
      posts: postRows.map((row) => mapPost(row, comments.get(asText(row.id)) ?? [], (activity.get(asText(row.id)) ?? []).slice().reverse())),
      products: productRows.map(mapProduct),
    },
  };
}

function readPlatforms(raw: unknown): Platform[] {
  if (Array.isArray(raw)) return parsePlatforms(raw.map((item) => String(item)).join(", "));
  if (typeof raw === "string") return parsePlatforms(raw);
  return [];
}

function readMemberId(raw: unknown): string {
  if (raw == null || raw === "") return "";
  if (typeof raw !== "string" || !/^[A-Za-z0-9_-]{1,80}$/.test(raw)) throw new HttpError(400, "Choose someone on the team.");
  return raw;
}

function readFullRoles(raw: unknown): RoleAssignments {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new HttpError(400, "Choose someone on the team.");
  const record = raw as Record<string, unknown>;
  const roles = blankRoles();
  for (const slot of ROLE_SLOTS) {
    if (slot.id in record) roles[slot.id] = readMemberId(record[slot.id]);
  }
  return roles;
}

function readRolePatch(raw: unknown): Partial<RoleAssignments> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new HttpError(400, "Choose someone on the team.");
  const record = raw as Record<string, unknown>;
  const roles: Partial<RoleAssignments> = {};
  for (const slot of ROLE_SLOTS) {
    if (slot.id in record) roles[slot.id] = readMemberId(record[slot.id]);
  }
  if (Object.keys(roles).length === 0) throw new HttpError(400, "Choose someone on the team.");
  return roles;
}

function readPersonName(raw: unknown): string {
  if (typeof raw !== "string") throw new HttpError(400, "Add a name.");
  const name = raw.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim();
  if (name.length < 1 || name.length > 60) throw new HttpError(400, "Names can be up to 60 characters.");
  return name;
}

async function listTeam(query: Query = sql): Promise<TeamMember[]> {
  const rows = await query("select id, name from team_members order by sort_order, name");
  return rows.map((row) => ({ id: asText(row.id), name: asText(row.name) }));
}

function knownMember(members: TeamMember[], id: string): string {
  if (!id) return "";
  if (!members.some((member) => member.id === id)) throw new HttpError(400, "Choose someone on the team.");
  return id;
}

function settleRoles(roles: RoleAssignments, members: TeamMember[], format: string): RoleAssignments {
  const next = !roles.content && !roles.shoot && !roles.edit ? defaultRoles(format, members) : roles;
  return {
    content: knownMember(members, next.content),
    shoot: knownMember(members, next.shoot),
    edit: knownMember(members, next.edit),
    product: knownMember(members, next.product),
    talent: isVideoFormat(format) ? knownMember(members, next.talent) : "",
    boost: knownMember(members, next.boost),
  };
}

function memberName(members: TeamMember[], id: string): string {
  return members.find((member) => member.id === id)?.name ?? "";
}

export function actorFrom(body: Record<string, unknown>): string {
  const name = typeof body.actorName === "string" ? body.actorName.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim() : "";
  if (name.length < 1 || name.length > 60) throw new HttpError(400, "Add your name first.");
  return name;
}

export function readCreate(body: Record<string, unknown>): PostInput {
  const postDate = clip(body.postDate, 10);
  if (!isIsoDate(postDate)) throw new HttpError(400, "Choose a valid date.");
  const status = clip(body.status, 40) || "Planned";
  if (!isStatus(status)) throw new HttpError(400, "Choose a status from the list.");
  return {
    postDate,
    title: clip(body.title, 240),
    theme: clip(body.theme, 400),
    pillar: clip(body.pillar, 120),
    platforms: readPlatforms(body.platforms),
    format: clip(body.format, 120),
    productName: clip(body.productName, 2000),
    imageLinks: clip(body.imageLinks, 4000),
    designDirection: clip(body.designDirection, 4000),
    toneNote: clip(body.toneNote, 1000),
    captionKhmer: clip(body.captionKhmer, 8000),
    captionEnglish: clip(body.captionEnglish, 8000),
    hashtags: clip(body.hashtags, 1000),
    status,
    boost: body.boost === true,
    boostObjective: clip(body.boostObjective, 80),
    roles: "roles" in body ? readFullRoles(body.roles) : blankRoles(),
  };
}

export function readPatch(body: Record<string, unknown>): PostPatch {
  const patch: PostPatch = {};
  if ("postDate" in body) {
    const postDate = clip(body.postDate, 10);
    if (!isIsoDate(postDate)) throw new HttpError(400, "Choose a valid date.");
    patch.postDate = postDate;
  }
  if ("title" in body) patch.title = clip(body.title, 240);
  if ("theme" in body) patch.theme = clip(body.theme, 400);
  if ("pillar" in body) patch.pillar = clip(body.pillar, 120);
  if ("platforms" in body) patch.platforms = readPlatforms(body.platforms);
  if ("format" in body) patch.format = clip(body.format, 120);
  if ("productName" in body) patch.productName = clip(body.productName, 2000);
  if ("imageLinks" in body) patch.imageLinks = clip(body.imageLinks, 4000);
  if ("designDirection" in body) patch.designDirection = clip(body.designDirection, 4000);
  if ("toneNote" in body) patch.toneNote = clip(body.toneNote, 1000);
  if ("captionKhmer" in body) patch.captionKhmer = clip(body.captionKhmer, 8000);
  if ("captionEnglish" in body) patch.captionEnglish = clip(body.captionEnglish, 8000);
  if ("hashtags" in body) patch.hashtags = clip(body.hashtags, 1000);
  if ("boost" in body) patch.boost = body.boost === true;
  if ("boostObjective" in body) patch.boostObjective = clip(body.boostObjective, 80);
  if ("status" in body) {
    const status = clip(body.status, 40);
    if (!isStatus(status)) throw new HttpError(400, "Choose a status from the list.");
    patch.status = status;
  }
  if ("roles" in body) patch.roles = readRolePatch(body.roles);
  if (Object.keys(patch).length === 0) throw new HttpError(400, "Nothing to update.");
  return patch;
}

async function ensureMonth(query: Query, brand: BrandId, isoDate: string): Promise<string> {
  const key = monthKey(brand, isoDate);
  if (!key) throw new HttpError(400, "Choose a valid date.");
  await query(
    `insert into months (id, brand_id, year, month, title) values ($1, $2, $3, $4, $5)
     on conflict (id) do nothing`,
    [key.id, brand, key.year, key.month, key.title],
  );
  return key.id;
}

export async function createEmptyMonth(brand: BrandId, year: number, month: number, actor: string): Promise<{ id: string; title: string; created: boolean }> {
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12 || year < 2024 || year > 2040) {
    throw new HttpError(400, "Choose a month.");
  }
  const iso = `${year}-${String(month).padStart(2, "0")}-01`;
  const key = monthKey(brand, iso);
  if (!key) throw new HttpError(400, "Choose a month.");
  const existing = await sql<{ id: string }>("select id from months where id = $1 and brand_id = $2", [key.id, brand]);
  if (existing[0]) return { id: key.id, title: key.title, created: false };
  await sql(
    `insert into months (id, brand_id, year, month, title) values ($1, $2, $3, $4, $5)
     on conflict (id) do nothing`,
    [key.id, brand, key.year, key.month, key.title],
  );
  await recordEvent({ kind: "edit", actor, showroom: brand, summary: `Created ${key.title}` });
  return { id: key.id, title: key.title, created: true };
}

export async function createPost(brand: BrandId, input: PostInput, actor: string): Promise<string> {
  if (!input.productName.trim() && !input.captionKhmer.trim() && !input.theme.trim() && !input.title.trim()) {
    throw new HttpError(400, "Add a product, a caption, or a theme.");
  }
  const id = randomUUID();
  const members = await listTeam();
  const roles = settleRoles(input.roles, members, input.format);
  await transaction(async (query) => {
    const monthId = await ensureMonth(query, brand, input.postDate);
    await query(
      `insert into posts (
         id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
         design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective,
         content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id, boost_member_id, updated_by
       ) values (
         $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26
       )`,
      [
        id,
        brand,
        monthId,
        input.postDate,
        input.title,
        input.theme,
        input.pillar,
        input.platforms.join(", "),
        input.format,
        input.productName,
        input.imageLinks,
        input.designDirection,
        input.toneNote,
        input.captionKhmer,
        input.captionEnglish,
        input.hashtags,
        input.status,
        input.boost,
        input.boostObjective,
        roles.content || null,
        roles.shoot || null,
        roles.edit || null,
        roles.product || null,
        roles.talent || null,
        roles.boost || null,
        actor,
      ],
    );
    await query("insert into activity (id, post_id, actor_name, summary) values ($1, $2, $3, $4)", [
      randomUUID(),
      id,
      actor,
      `${actor} added this post.`,
    ]);
    await recordEvent(
      { kind: "edit", actor, showroom: brand, summary: `Created a post for ${subjectLine(input.productName, input.theme)}` },
      query,
    );
  });
  return id;
}

async function loadOwnedPost(brand: BrandId, id: string): Promise<Post | null> {
  const rows = await sql<Record<string, unknown>>(
    `select ${POST_FIELDS} from posts where id = $1 and brand_id = $2`,
    [id, brand],
  );
  if (!rows[0]) return null;
  return mapPost(rows[0], [], []);
}

export async function updatePost(brand: BrandId, id: string, patch: PostPatch, actor: string): Promise<void> {
  const current = await loadOwnedPost(brand, id);
  if (!current) throw new HttpError(404, "That post is not on this showroom.");
  const members = await listTeam();
  const nextFormat = patch.format ?? current.format;
  const nextRoles: RoleAssignments = { ...current.roles };
  if (patch.roles) {
    for (const slot of ROLE_SLOTS) {
      const value = patch.roles[slot.id];
      if (value !== undefined) nextRoles[slot.id] = knownMember(members, value);
    }
  }
  if (!isVideoFormat(nextFormat)) nextRoles.talent = "";
  const lines: string[] = [];
  if (patch.status && patch.status !== current.status) lines.push(`${actor} moved this to ${patch.status}.`);
  for (const slot of ROLE_SLOTS) {
    if (nextRoles[slot.id] === current.roles[slot.id]) continue;
    const label = ROLE_SLOTS.find((item) => item.id === slot.id)?.label ?? slot.id;
    const name = memberName(members, nextRoles[slot.id]);
    lines.push(name ? `${actor} set ${label} to ${name}.` : `${actor} cleared ${label}.`);
  }
  const writing: string[] = [];
  if (patch.captionKhmer !== undefined && patch.captionKhmer !== current.captionKhmer) writing.push("Khmer caption");
  if (patch.captionEnglish !== undefined && patch.captionEnglish !== current.captionEnglish) writing.push("English gist");
  if (patch.hashtags !== undefined && patch.hashtags !== current.hashtags) writing.push("hashtags");
  if (patch.designDirection !== undefined && patch.designDirection !== current.designDirection) writing.push("creative brief");
  if (patch.toneNote !== undefined && patch.toneNote !== current.toneNote) writing.push("tone note");
  if (writing.length) lines.push(`${actor} updated the ${writing.join(", ")}.`);
  const details: string[] = [];
  if (patch.title !== undefined && patch.title !== current.title) details.push("title");
  if (patch.theme !== undefined && patch.theme !== current.theme) details.push("theme");
  if (patch.boost !== undefined && patch.boost !== current.boost) details.push(patch.boost ? "boost on" : "boost off");
  if (patch.boostObjective !== undefined && patch.boostObjective !== current.boostObjective) details.push("boost objective");
  if (patch.pillar !== undefined && patch.pillar !== current.pillar) details.push("pillar");
  if (patch.format !== undefined && patch.format !== current.format) details.push("format");
  if (patch.productName !== undefined && patch.productName !== current.productName) details.push("product");
  if (patch.imageLinks !== undefined && patch.imageLinks !== current.imageLinks) details.push("images");
  if (patch.postDate !== undefined && patch.postDate !== current.postDate) details.push("date");
  if (patch.platforms && patch.platforms.join(", ") !== current.platforms.join(", ")) details.push("platforms");
  if (details.length) lines.push(`${actor} updated the ${details.join(", ")}.`);
  if (lines.length === 0) return;

  await transaction(async (query) => {
    const sets: string[] = [];
    const params: unknown[] = [];
    const set = (column: string, value: unknown) => {
      params.push(value);
      sets.push(`${column} = $${params.length}`);
    };
    if (patch.postDate && patch.postDate !== current.postDate) {
      const monthId = await ensureMonth(query, brand, patch.postDate);
      set("post_date", patch.postDate);
      set("month_id", monthId);
    }
    if (patch.title !== undefined) set("title", patch.title);
    if (patch.theme !== undefined) set("theme", patch.theme);
    if (patch.pillar !== undefined) set("pillar", patch.pillar);
    if (patch.platforms) set("platforms", patch.platforms.join(", "));
    if (patch.format !== undefined) set("format", patch.format);
    if (patch.productName !== undefined) set("product_name", patch.productName);
    if (patch.imageLinks !== undefined) set("image_links", patch.imageLinks);
    if (patch.designDirection !== undefined) set("design_direction", patch.designDirection);
    if (patch.toneNote !== undefined) set("tone_note", patch.toneNote);
    if (patch.boost !== undefined) set("boost", patch.boost);
    if (patch.boostObjective !== undefined) set("boost_objective", patch.boostObjective);
    if (patch.captionKhmer !== undefined) set("caption_khmer", patch.captionKhmer);
    if (patch.captionEnglish !== undefined) set("caption_english", patch.captionEnglish);
    if (patch.hashtags !== undefined) set("hashtags", patch.hashtags);
    if (patch.status) set("status", patch.status);
    for (const slot of ROLE_SLOTS) {
      if (nextRoles[slot.id] !== current.roles[slot.id]) set(ROLE_COLUMNS[slot.id], nextRoles[slot.id] || null);
    }
    set("updated_by", actor);
    params.push(id, brand);
    await query(
      `update posts set ${sets.join(", ")}, updated_at = now() where id = $${params.length - 1} and brand_id = $${params.length}`,
      params,
    );
    for (const summary of lines) {
      await query("insert into activity (id, post_id, actor_name, summary) values ($1, $2, $3, $4)", [
        randomUUID(),
        id,
        actor,
        summary,
      ]);
    }
    const label = subjectLine(current.productName, current.theme);
    const statusChanged = Boolean(patch.status && patch.status !== current.status);
    const summary =
      statusChanged && lines.length > 1
        ? `Edited ${label} and moved it to ${patch.status}`
        : statusChanged
          ? `Moved ${label} to ${patch.status}`
          : `Edited ${label}`;
    await recordEvent({ kind: "edit", actor, showroom: brand, summary }, query);
  });
}

export async function deletePost(brand: BrandId, id: string, actor: string): Promise<void> {
  const current = await loadOwnedPost(brand, id);
  if (!current) throw new HttpError(404, "That post is not on this showroom.");
  const rows = await sql<{ id: string }>("delete from posts where id = $1 and brand_id = $2 returning id", [id, brand]);
  if (!rows[0]) throw new HttpError(404, "That post is not on this showroom.");
  await recordEvent({
    kind: "edit",
    actor,
    showroom: brand,
    summary: `Deleted ${subjectLine(current.productName, current.theme)}`,
  });
}

export async function deleteEmptyMonth(brand: BrandId, id: string, actor: string): Promise<void> {
  const current = await sql<{ title: string }>("select title from months where id = $1 and brand_id = $2", [id, brand]);
  const rows = await sql<{ id: string }>(
    `delete from months where id = $1 and brand_id = $2
     and not exists (select 1 from posts p where p.month_id = months.id)
     returning id`,
    [id, brand],
  );
  if (!rows[0]) throw new HttpError(400, "Only an empty month can be removed.");
  await recordEvent({
    kind: "edit",
    actor,
    showroom: brand,
    summary: `Removed ${current[0]?.title || "an empty month"}`,
  });
}

export async function addComment(brand: BrandId, postId: string, author: string, body: string): Promise<void> {
  const text = body.replace(/\u0000/g, "").trim();
  if (text.length < 1 || text.length > 2000) throw new HttpError(400, "Write a comment of up to 2000 characters.");
  const owned = await sql<{ id: string }>("select id from posts where id = $1 and brand_id = $2", [postId, brand]);
  if (!owned[0]) throw new HttpError(404, "That post is not on this showroom.");
  const post = await loadOwnedPost(brand, postId);
  await sql("insert into comments (id, post_id, author_name, body) values ($1, $2, $3, $4)", [
    randomUUID(),
    postId,
    author,
    text,
  ]);
  await recordEvent({
    kind: "edit",
    actor: author,
    showroom: brand,
    summary: `Commented on ${subjectLine(post?.productName ?? "", post?.theme ?? "")}`,
  });
}

export type MonthImportSummary = {
  id: string;
  title: string;
  posts: number;
  products: number;
  exists: boolean;
};

async function existingMonthIds(brand: BrandId, months: ParsedMonth[]): Promise<Set<string>> {
  if (months.length === 0) return new Set();
  const ids = months.map((month) => `${brand}-${month.year}-${String(month.month).padStart(2, "0")}`);
  const placeholders = ids.map((_, index) => `$${index + 2}`).join(", ");
  const rows = await sql<{ id: string }>(
    `select id from months where brand_id = $1 and id in (${placeholders})`,
    [brand, ...ids],
  );
  return new Set(rows.map((row) => row.id));
}

function summarize(brand: BrandId, months: ParsedMonth[], existing: Set<string>): MonthImportSummary[] {
  return months.map((month) => {
    const id = `${brand}-${month.year}-${String(month.month).padStart(2, "0")}`;
    return { id, title: month.title, posts: month.posts.length, products: month.products.length, exists: existing.has(id) };
  });
}

async function insertMonthContents(query: Query, brand: BrandId, month: ParsedMonth, id: string, includeContext: boolean, members: TeamMember[]): Promise<void> {
  if (includeContext) {
    for (const [index, theme] of month.themes.entries()) {
      await query(
        "insert into week_themes (id, month_id, label, summary, sort_order) values ($1, $2, $3, $4, $5)",
        [randomUUID(), id, theme.label, theme.summary, index + 1],
      );
    }
    for (const [index, note] of month.notes.entries()) {
      const body = visibleNote(note);
      if (!body) continue;
      await query("insert into month_notes (id, month_id, body, sort_order) values ($1, $2, $3, $4)", [
        randomUUID(),
        id,
        body,
        index + 1,
      ]);
    }
    for (const product of month.products) await insertProduct(query, brand, id, product);
  }
  for (const post of month.posts) {
    const roles = defaultRoles(post.format, members);
    await query(
      `insert into posts (
         id, brand_id, month_id, post_date, theme, pillar, platforms, format, product_name, image_links,
         design_direction, caption_khmer, caption_english, hashtags, status,
         content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id
       ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)`,
      [
        randomUUID(),
        brand,
        id,
        post.postDate,
        post.theme,
        post.pillar,
        post.platforms.join(", "),
        post.format,
        post.productName,
        post.imageLinks,
        post.designDirection,
        post.captionKhmer,
        post.captionEnglish,
        post.hashtags,
        post.status,
        roles.content || null,
        roles.shoot || null,
        roles.edit || null,
        roles.product || null,
        roles.talent || null,
      ],
    );
  }
}

async function insertProduct(query: Query, brand: BrandId, monthId: string, product: ParsedProduct): Promise<void> {
  await query(
    `insert into products (
       id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label, sales_price,
       promotion, promo_price, stock_qty, aging_days, location, image_url, notes
     ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)`,
    [
      randomUUID(),
      brand,
      monthId,
      product.role,
      product.usedOn,
      product.code,
      product.name,
      product.className,
      product.maker,
      product.sizeLabel,
      product.salesPrice,
      product.promotion,
      product.promoPrice,
      product.stockQty,
      "",
      product.location,
      product.imageUrl,
      product.notes,
    ],
  );
}

export async function importCalendar(brand: BrandId, parsed: ParsedFile, mode: "preview" | "create" | "append" | "replace", actor = "") {
  const existing = await existingMonthIds(brand, parsed.months);
  const months = summarize(brand, parsed.months, existing);
  if (mode === "preview") return { preview: true as const, months, warnings: parsed.warnings };
  if (mode === "create" && months.some((month) => month.exists)) {
    return { conflict: true as const, months, warnings: parsed.warnings };
  }
  await transaction(async (query) => {
    const members = await listTeam(query);
    for (const month of parsed.months) {
      const id = `${brand}-${month.year}-${String(month.month).padStart(2, "0")}`;
      const exists = existing.has(id);
      if (mode === "replace" && exists) {
        await query("delete from months where id = $1 and brand_id = $2", [id, brand]);
      }
      await query(
        `insert into months (id, brand_id, year, month, title) values ($1, $2, $3, $4, $5)
         on conflict (id) do nothing`,
        [id, brand, month.year, month.month, month.title],
      );
      const full = mode === "replace" || mode === "create" || !exists;
      const stored = full ? month : { ...month, themes: [], notes: [], products: [] };
      await insertMonthContents(query, brand, stored, id, full, members);
      await rememberTerms(query, brand, stored.posts);
      const verb = mode === "replace" && exists ? "Replaced" : exists ? "Added posts to" : "Imported";
      if (actor) {
        await recordEvent({ kind: "edit", actor, showroom: brand, summary: `${verb} ${month.title}` }, query);
      } else {
        await query("update sync_clock set revision = now() where id = 1");
      }
    }
  });
  return { ok: true as const, months, warnings: parsed.warnings };
}

export async function addTeamMember(rawName: unknown): Promise<TeamMember> {
  const name = readPersonName(rawName);
  const existing = await listTeam();
  if (existing.length >= 40) throw new HttpError(400, "The team list is full.");
  if (existing.some((member) => member.name.toLowerCase() === name.toLowerCase())) {
    throw new HttpError(400, "That name is already on the team.");
  }
  const id = `tm-${randomUUID()}`;
  await sql("insert into team_members (id, name, sort_order) values ($1, $2, $3)", [id, name, existing.length + 1]);
  return { id, name };
}

export async function renameTeamMember(id: string, rawName: unknown): Promise<void> {
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(id)) throw new HttpError(404, "That person is not on the team.");
  const name = readPersonName(rawName);
  const existing = await listTeam();
  if (!existing.some((member) => member.id === id)) throw new HttpError(404, "That person is not on the team.");
  if (existing.some((member) => member.id !== id && member.name.toLowerCase() === name.toLowerCase())) {
    throw new HttpError(400, "That name is already on the team.");
  }
  await sql("update team_members set name = $1 where id = $2", [name, id]);
}

export async function removeTeamMember(id: string): Promise<void> {
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(id)) throw new HttpError(404, "That person is not on the team.");
  const rows = await sql<{ id: string }>("delete from team_members where id = $1 returning id", [id]);
  if (!rows[0]) throw new HttpError(404, "That person is not on the team.");
}

const TERM_COLUMN: Record<CatalogKind, "format" | "pillar" | "theme"> = {
  format: "format",
  pillar: "pillar",
  theme: "theme",
};

function readTermLabel(kind: CatalogKind, raw: unknown): string {
  const max = kind === "theme" ? 400 : 120;
  if (typeof raw !== "string") throw new HttpError(400, "Add a name.");
  const label = raw.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
  if (label.length < 1) throw new HttpError(400, "Add a name.");
  return label;
}

async function listTerms(brand: BrandId, query: Query = sql): Promise<CatalogLists> {
  const rows = await query(
    "select id, kind, label from catalog_terms where brand_id = $1 order by sort_order, label",
    [brand],
  );
  const lists: CatalogLists = { formats: [], pillars: [], themes: [] };
  for (const row of rows) {
    const term: CatalogTerm = { id: asText(row.id), kind: asText(row.kind) as CatalogKind, label: asText(row.label) };
    if (term.kind === "format") lists.formats.push(term);
    else if (term.kind === "pillar") lists.pillars.push(term);
    else if (term.kind === "theme") lists.themes.push(term);
  }
  return lists;
}

async function rememberTerms(query: Query, brand: BrandId, posts: { format: string; pillar: string; theme: string }[]): Promise<void> {
  for (const kind of CATALOG_KINDS) {
    const seen = new Set<string>();
    for (const post of posts) {
      const label = post[kind].replace(/\s+/g, " ").trim();
      const key = label.toLowerCase();
      if (!label || seen.has(key)) continue;
      seen.add(key);
      const existing = await query(
        "select id from catalog_terms where brand_id = $1 and kind = $2 and lower(label) = lower($3)",
        [brand, kind, label],
      );
      if (existing[0]) continue;
      const count = await query<{ n: number }>(
        "select count(*)::int as n from catalog_terms where brand_id = $1 and kind = $2",
        [brand, kind],
      );
      if (Number(count[0]?.n ?? 0) >= 80) continue;
      const sort = await query<{ n: number }>(
        "select coalesce(max(sort_order), 0)::int as n from catalog_terms where brand_id = $1 and kind = $2",
        [brand, kind],
      );
      await query(
        "insert into catalog_terms (id, brand_id, kind, label, sort_order) values ($1, $2, $3, $4, $5) on conflict (brand_id, kind, label) do nothing",
        [`ct-${randomUUID()}`, brand, kind, label, Number(sort[0]?.n ?? 0) + 1],
      );
    }
  }
}

export async function addTerm(brand: BrandId, kind: CatalogKind, rawLabel: unknown): Promise<CatalogTerm> {
  const label = readTermLabel(kind, rawLabel);
  const existing = await listTerms(brand);
  const bucket = kind === "format" ? existing.formats : kind === "pillar" ? existing.pillars : existing.themes;
  if (bucket.length >= 80) throw new HttpError(400, "That list is full.");
  if (bucket.some((term) => term.label.toLowerCase() === label.toLowerCase())) {
    throw new HttpError(400, "That name is already in the list.");
  }
  const id = `ct-${randomUUID()}`;
  await sql("insert into catalog_terms (id, brand_id, kind, label, sort_order) values ($1, $2, $3, $4, $5)", [
    id,
    brand,
    kind,
    label,
    bucket.length + 1,
  ]);
  return { id, kind, label };
}

export async function renameTerm(brand: BrandId, id: string, rawLabel: unknown): Promise<void> {
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(id)) throw new HttpError(404, "That entry is not on this showroom.");
  const rows = await sql<{ id: string; kind: string; label: string }>(
    "select id, kind, label from catalog_terms where id = $1 and brand_id = $2",
    [id, brand],
  );
  const current = rows[0];
  if (!current || !CATALOG_KINDS.includes(current.kind as CatalogKind)) {
    throw new HttpError(404, "That entry is not on this showroom.");
  }
  const kind = current.kind as CatalogKind;
  const label = readTermLabel(kind, rawLabel);
  if (label === current.label) return;
  const duplicate = await sql<{ id: string }>(
    "select id from catalog_terms where brand_id = $1 and kind = $2 and lower(label) = lower($3) and id <> $4",
    [brand, kind, label, id],
  );
  if (duplicate[0]) throw new HttpError(400, "That name is already in the list.");
  const column = TERM_COLUMN[kind];
  await transaction(async (query) => {
    await query(`update posts set ${column} = $1, updated_at = now() where brand_id = $2 and ${column} = $3`, [
      label,
      brand,
      current.label,
    ]);
    await query("update catalog_terms set label = $1 where id = $2 and brand_id = $3", [label, id, brand]);
  });
}

export async function removeTerm(
  brand: BrandId,
  id: string,
  confirm: boolean,
): Promise<{ ok: true } | { used: number; label: string }> {
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(id)) throw new HttpError(404, "That entry is not on this showroom.");
  const rows = await sql<{ id: string; kind: string; label: string }>(
    "select id, kind, label from catalog_terms where id = $1 and brand_id = $2",
    [id, brand],
  );
  const current = rows[0];
  if (!current || !CATALOG_KINDS.includes(current.kind as CatalogKind)) {
    throw new HttpError(404, "That entry is not on this showroom.");
  }
  const column = TERM_COLUMN[current.kind as CatalogKind];
  const used = await sql<{ n: number }>(
    `select count(*)::int as n from posts where brand_id = $1 and ${column} = $2`,
    [brand, current.label],
  );
  const count = Number(used[0]?.n ?? 0);
  if (count > 0 && !confirm) return { used: count, label: current.label };
  await sql("delete from catalog_terms where id = $1 and brand_id = $2", [id, brand]);
  return { ok: true };
}

export async function loadPulse(brand: BrandId): Promise<PulsePost[]> {
  await ensureCalendarSeed();
  const rows = await sql(
    `select id, post_date::text as post_date, status, platforms, title, theme, product_name, pillar, format
     from posts where brand_id = $1 order by post_date, id`,
    [brand],
  );
  return rows.map((row) => {
    const status = asText(row.status);
    return {
      id: asText(row.id),
      postDate: asText(row.post_date).slice(0, 10),
      status: isStatus(status) ? status : "Planned",
      platforms: parsePlatforms(asText(row.platforms)),
      title: asText(row.title),
      theme: asText(row.theme),
      productName: asText(row.product_name),
      pillar: asText(row.pillar),
      format: asText(row.format),
    };
  });
}

export function summarizePulse(posts: PulsePost[]) {
  const bounds = periodBounds();
  const byStatus = { "Draft for review": 0, Planned: 0, Designing: 0, "Ready for review": 0, Approved: 0, Posted: 0 };
  const byPlatform: Record<Platform, number> = { Facebook: 0, Instagram: 0, TikTok: 0, Telegram: 0 };
  for (const post of posts) {
    byStatus[post.status] += 1;
    for (const platform of post.platforms) byPlatform[platform] += 1;
  }
  const upcoming = posts.filter((post) => post.postDate >= bounds.weekStart && post.postDate <= bounds.weekEnd);
  return { metrics: metricsFor(posts), byStatus, byPlatform, upcoming, bounds };
}

export async function searchPosts(brand: BrandId, queryText: string): Promise<{ id: string; monthId: string; postDate: string; title: string; theme: string }[]> {
  const needle = `%${queryText.replace(/[\\%_]/g, "\\$&")}%`;
  const rows = await sql(
    `select id, month_id, post_date::text as post_date, product_name, theme
     from posts
     where brand_id = $1
       and (product_name ilike $2 escape '\\' or theme ilike $2 escape '\\' or pillar ilike $2 escape '\\'
            or caption_english ilike $2 escape '\\' or caption_khmer ilike $2 escape '\\')
     order by post_date desc
     limit 8`,
    [brand, needle],
  );
  return rows.map((row) => ({
    id: asText(row.id),
    monthId: asText(row.month_id),
    postDate: asText(row.post_date).slice(0, 10),
    title: asText(row.product_name).split("\n")[0] || asText(row.theme) || "Post",
    theme: asText(row.theme),
  }));
}
