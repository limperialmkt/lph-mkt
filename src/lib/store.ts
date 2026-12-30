import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Firestore,
} from "firebase/firestore";
import { getFirebaseAuth, getFirebaseDb, firebaseConfigured } from "./firebase";
import { isMetaSyncAdmin } from "./meta-admin";
import { AppError } from "./errors";
import { fallbackCalendar, buildJanuarySeed, listsFromTerms, SEEDED_TEAM, type SeedMonth } from "./seed-data";
import { galleryImages } from "./drive";
import { mapPhotoOrder, normalizePhotoOrder, photoLinkKey, photoUploadKey, removeImageLink } from "./photo-order";
import {
  BRANDS,
  CATALOG_KINDS,
  ROLE_SLOTS,
  blankRoles,
  clip,
  defaultRoles,
  isBriefCategory,
  isCatalogKind,
  isIsoDate,
  isVideoFormat,
  metricsFor,
  monthKey,
  normalizeStatus,
  parsePlatforms,
  parseTheme,
  periodBounds,
  recommendedPostTime,
  visibleNote,
  type ActivityItem,
  type BrandId,
  type BriefCategory,
  type BriefItem,
  type BriefNote,
  type BriefShowroom,
  type CalendarPayload,
  type CatalogKind,
  type CatalogLists,
  type CatalogTerm,
  type Comment,
  type MonthStrategy,
  type MonthSummary,
  type MorningBrief,
  type Platform,
  type Post,
  type PostInput,
  type Product,
  type PulsePost,
  type RoleAssignments,
  type RoleChecklist,
  type RoleSlot,
  type Status,
  type TeamMember,
  type ThemeWeek,
} from "./model";
import { greetingName, isAdsReporter, type DailyReport, type ReportTask } from "./reports";
import { PERFORMANCE_SEED, readSnapshot, type PerfSnapshot } from "./performance-data";
import type { ParsedFile, ParsedMonth, ParsedProduct } from "./sheet";

export type TeamEvent = {
  id: string;
  kind: "access" | "edit";
  actorName: string;
  showroom: string;
  summary: string;
  createdAt: string;
};

export type PresencePerson = {
  name: string;
  showroom: string;
  section: string;
};

export type PostPatch = Omit<Partial<PostInput>, "roles"> & { roles?: Partial<RoleAssignments>; checklist?: RoleChecklist };

type MonthDoc = {
  brandId: BrandId;
  year: number;
  month: number;
  title: string;
  strategy: MonthStrategy | null;
  themes: ThemeWeek[];
  notes: { id: string; body: string }[];
  products: Product[];
};

let fallbackMode = false;
let seedPromise: Promise<void> | null = null;
const photoCache = new Map<string, string>();
const listeners = new Set<() => void>();

function db(): Firestore {
  return getFirebaseDb();
}

function nowIso(): string {
  return new Date().toISOString();
}

function uid(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

function asText(value: unknown): string {
  return value == null ? "" : String(value);
}

function requireAuth(): void {
  if (!firebaseConfigured()) throw new AppError(503, "Firebase is not configured yet.");
  if (!getFirebaseAuth().currentUser) throw new AppError(401, "Locked");
}

function currentEmail(): string {
  return getFirebaseAuth().currentUser?.email ?? "";
}

function canWritePerformance(): boolean {
  return isMetaSyncAdmin(currentEmail());
}

export function isCalendarAdmin(email = currentEmail()): boolean {
  return isMetaSyncAdmin(email);
}

function requireAdmin(): void {
  if (!isCalendarAdmin()) throw new AppError(403, "Only the admin account can change Team or Lists.");
}

function notify(): void {
  for (const listener of listeners) listener();
  if (typeof window !== "undefined") window.dispatchEvent(new Event("lph-remote"));
}

export function subscribeStore(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function usingFallback(): boolean {
  return fallbackMode;
}

function parseStrategy(value: unknown): MonthStrategy | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Partial<MonthStrategy>;
  if (typeof raw.headline !== "string") return null;
  const lines = (input: unknown) => (Array.isArray(input) ? input.filter((item): item is string => typeof item === "string") : []);
  const numbers = Array.isArray(raw.keyNumbers)
    ? raw.keyNumbers.filter(
        (item): item is { label: string; value: string } =>
          Boolean(item) && typeof item === "object" && typeof item.label === "string" && typeof item.value === "string",
      )
    : [];
  return {
    headline: raw.headline,
    working: lines(raw.working),
    dropped: lines(raw.dropped),
    boostRule: typeof raw.boostRule === "string" ? raw.boostRule : "",
    boostPlan: typeof raw.boostPlan === "string" ? raw.boostPlan : "",
    tone: typeof raw.tone === "string" ? raw.tone : "",
    focus: lines(raw.focus),
    keyNumbers: numbers,
  };
}

function mapRoles(raw: unknown): RoleAssignments {
  const record = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return {
    content: asText(record.content),
    shoot: asText(record.shoot),
    edit: asText(record.edit),
    product: asText(record.product),
    talent: asText(record.talent),
    boost: asText(record.boost),
  };
}

function mapChecklist(raw: unknown): RoleChecklist {
  const record = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const checklist: RoleChecklist = {};
  for (const slot of ROLE_SLOTS) {
    if (record[slot.id] === true) checklist[slot.id] = true;
  }
  return checklist;
}

function mapPhotoIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is string => typeof item === "string" && /^[A-Za-z0-9_-]{1,80}$/.test(item));
}

function mapPost(id: string, raw: Record<string, unknown>): Post {
  const status = asText(raw.status);
  const platforms = Array.isArray(raw.platforms)
    ? parsePlatforms(raw.platforms.map((item) => String(item)).join(", "))
    : parsePlatforms(asText(raw.platforms));
  const comments = Array.isArray(raw.comments)
    ? raw.comments
        .filter((item): item is Comment => Boolean(item) && typeof item === "object")
        .map((item) => ({
          id: asText((item as Comment).id),
          authorName: asText((item as Comment).authorName),
          body: asText((item as Comment).body),
          createdAt: asText((item as Comment).createdAt),
        }))
    : [];
  const activity = Array.isArray(raw.activity)
    ? raw.activity
        .filter((item): item is ActivityItem => Boolean(item) && typeof item === "object")
        .map((item) => ({
          id: asText((item as ActivityItem).id),
          actorName: asText((item as ActivityItem).actorName),
          summary: asText((item as ActivityItem).summary),
          createdAt: asText((item as ActivityItem).createdAt),
        }))
    : [];
  return {
    id,
    brandId: asText(raw.brandId) as BrandId,
    monthId: asText(raw.monthId),
    postDate: asText(raw.postDate).slice(0, 10),
    title: asText(raw.title),
    theme: asText(raw.theme),
    pillar: asText(raw.pillar),
    platforms,
    format: asText(raw.format),
    productName: asText(raw.productName),
    imageLinks: asText(raw.imageLinks),
    designDirection: asText(raw.designDirection),
    toneNote: asText(raw.toneNote),
    captionKhmer: asText(raw.captionKhmer),
    captionEnglish: asText(raw.captionEnglish),
    hashtags: asText(raw.hashtags),
    status: normalizeStatus(status),
    boost: raw.boost === true,
    boostObjective: asText(raw.boostObjective),
    roles: mapRoles(raw.roles),
    postTime: asText(raw.postTime),
    updatedBy: asText(raw.updatedBy),
    updatedAt: asText(raw.updatedAt),
    photoUpdatedAt: asText(raw.photoUpdatedAt),
    uploadedPhotoIds: mapPhotoIds(raw.uploadedPhotoIds),
    photoOrder: mapPhotoOrder(raw.photoOrder),
    checklist: mapChecklist(raw.checklist),
    syncedReportKeys: Array.isArray(raw.syncedReportKeys)
      ? raw.syncedReportKeys.filter((item): item is string => typeof item === "string" && item.length > 0 && item.length < 400)
      : [],
    comments,
    activity: activity.slice().reverse(),
  };
}

function postPayload(post: Post): Record<string, unknown> {
  return {
    brandId: post.brandId,
    monthId: post.monthId,
    postDate: post.postDate,
    title: post.title,
    theme: post.theme,
    pillar: post.pillar,
    platforms: post.platforms,
    format: post.format,
    productName: post.productName,
    imageLinks: post.imageLinks,
    designDirection: post.designDirection,
    toneNote: post.toneNote,
    captionKhmer: post.captionKhmer,
    captionEnglish: post.captionEnglish,
    hashtags: post.hashtags,
    status: post.status,
    boost: post.boost,
    boostObjective: post.boostObjective,
    roles: post.roles,
    postTime: post.postTime,
    updatedBy: post.updatedBy,
    updatedAt: post.updatedAt,
    photoUpdatedAt: post.photoUpdatedAt,
    uploadedPhotoIds: post.uploadedPhotoIds,
    photoOrder: post.photoOrder,
    checklist: post.checklist,
    syncedReportKeys: post.syncedReportKeys,
    comments: post.comments,
    activity: post.activity.slice().reverse(),
  };
}

async function recordEvent(event: { kind: "access" | "edit"; actor: string; showroom: string; summary: string }): Promise<void> {
  const actor = event.actor.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
  const summary = event.summary.replace(/\u0000/g, "").replace(/\s+/g, " ").trim().slice(0, 240);
  if (!actor || !summary || fallbackMode) return;
  const showroom = event.showroom === "lpl" || event.showroom === "lph" || event.showroom === "both" ? event.showroom : "";
  const id = uid("ev");
  await setDoc(doc(db(), "events", id), {
    kind: event.kind,
    actorName: actor,
    showroom,
    summary,
    createdAt: nowIso(),
  });
  await setDoc(doc(db(), "meta", "clock"), { revision: nowIso() }, { merge: true });
}

async function writeSeedMonth(batch: ReturnType<typeof writeBatch>, month: SeedMonth): Promise<void> {
  batch.set(doc(db(), "months", month.id), {
    brandId: month.brandId,
    year: month.year,
    month: month.month,
    title: month.title,
    strategy: month.strategy,
    themes: month.themes,
    notes: month.notes,
    products: month.products,
  });
  for (const post of month.posts) batch.set(doc(db(), "posts", post.id), postPayload(post));
  for (const [index, term] of month.terms.entries()) {
    batch.set(doc(db(), "terms", term.id), {
      brandId: month.brandId,
      kind: term.kind,
      label: term.label,
      sortOrder: 200 + index,
    });
  }
}

export async function ensureSeed(): Promise<void> {
  if (!firebaseConfigured()) {
    fallbackMode = true;
    return;
  }
  requireAuth();
  if (seedPromise) return seedPromise;
  seedPromise = (async () => {
    try {
      const months = await getDocs(collection(db(), "months"));
      if (!months.empty) {
        fallbackMode = false;
        await applyLphJanuaryPlan().catch((error: unknown) => {
          console.warn("Could not apply the approved January 2027 LP Home plan.", error);
        });
        await migrateCalendarRecords().catch((error: unknown) => {
          console.warn("Could not migrate calendar statuses or campaign details.", error);
        });
        await applyLphJan30Trim().catch((error: unknown) => {
          console.warn("Could not apply the approved LP Home 30 Jan post update.", error);
        });
        await applyLphJanAdjust1().catch((error: unknown) => {
          console.warn("Could not apply the approved LP Home January plan adjustments.", error);
        });
        await applyLplJanuaryPlan1().catch((error: unknown) => {
          console.warn("Could not apply the approved Limperial Luxury January plan.", error);
        });
        await applyLplJanAdjust1().catch((error: unknown) => {
          console.warn("Could not apply the approved Limperial Luxury January plan adjustments.", error);
        });
        const performance = await getDocs(collection(db(), "performance"));
        if (performance.empty && canWritePerformance()) {
          const batch = writeBatch(db());
          batch.set(doc(db(), "performance", "lpl"), { snapshot: PERFORMANCE_SEED.lpl, updatedAt: nowIso() });
          batch.set(doc(db(), "performance", "lph"), { snapshot: PERFORMANCE_SEED.lph, updatedAt: nowIso() });
          await batch.commit();
        }
        return;
      }
      const seed = buildJanuarySeed();
      const batch = writeBatch(db());
      batch.set(doc(db(), "meta", "app"), { calendarSeedVersion: seedVersion(), lphJanuaryPlan: LPH_JANUARY_PLAN, seededAt: nowIso() });
      for (const [index, member] of seed.team.entries()) {
        batch.set(doc(db(), "team", member.id), { name: member.name, sortOrder: index + 1 });
      }
      for (const month of seed.months) await writeSeedMonth(batch, month);
      if (canWritePerformance()) {
        batch.set(doc(db(), "performance", "lpl"), { snapshot: PERFORMANCE_SEED.lpl, updatedAt: nowIso() });
        batch.set(doc(db(), "performance", "lph"), { snapshot: PERFORMANCE_SEED.lph, updatedAt: nowIso() });
      }
      await batch.commit();
      fallbackMode = false;
    } catch (error) {
      fallbackMode = true;
      console.warn("Could not seed Firestore; showing the verified January 2027 calendar locally.", error);
    }
  })().finally(() => {
    seedPromise = null;
  });
  return seedPromise;
}

function seedVersion(): string {
  return "8";
}

const LPH_JANUARY_PLAN = "lph-jan-2027-approved";
const CALENDAR_REDESIGN = "calendar-redesign-1";
const LPH_JAN30_TRIM = "lph-jan30-trim-1";
const LPH_JAN30_CAPTION =
  "នៅសល់មួយសប្តាហ៍ទៀតដល់ចូលឆ្នាំចិន។ តុ Gloria និង Luna រៀបសម្រាប់អាហារជួបជុំគ្រួសារ។ ឈុតជ្រើសរើស — ផ្ញើសារមកផេក។";
const LPH_JAN_ADJUST_1 = "lph-jan-adjust-1";
const LPL_JANUARY_PLAN_1 = "lpl-january-plan-1";
const LPL_JAN_ADJUST_1 = "lpl-jan-adjust-1";
const LPH_JAN_ADJUST_CAPTIONS: Record<string, string> = {
  "2027-01-04": "សាឡុងថ្មី សម្រាប់ឆ្នាំថ្មី។ សាឡុងនីមួយៗនៅលើស្លាយដាច់ដោយឡែក។ ការលក់ពិសេសឆ្នាំថ្មី រហូតដល់ ១៥ មករា។",
  "2027-01-09": "ទួរគី ឬម៉ាឡេស៊ី? មើលសាឡុងពីរ រួចជ្រើសរើសស្ទីលដែលសមនឹងបន្ទប់ទទួលភ្ញៀវ។",
  "2027-01-12": "ពាក់កណ្តាលការលក់ពិសេស។ សាកសាឡុង SUDE Milano និងសាឡុងម៉ាឡេស៊ី ៣ កៅអី រួចមើលថាមួយណានៅតែជារបស់អ្នក។",
  "2027-01-14": "ថ្ងៃចុងក្រោយមុនបញ្ចប់។ ស្លាយនីមួយៗមានសាឡុងមួយ។ ការលក់ពិសេសឆ្នាំថ្មីបញ្ចប់ថ្ងៃស្អែក។",
  "2027-01-15": "ថ្ងៃចុងក្រោយ។ ការលក់ពិសេសឆ្នាំថ្មីបញ្ចប់យប់នេះ។ ផ្ញើសារមកផេក។",
  "2027-01-19": "អាហារជួបជុំ តើអ្នកណាអង្គុយកន្លែងណា? តុ Gloria រៀបរួចសម្រាប់គ្រួសារ។",
  "2027-01-21": "អាហារគ្រួសារធំ? តុ Luna អាចអង្គុយបានគ្រប់គ្នា។ ផ្ញើសារមកផេក។",
  "2027-01-28": "តើគ្រួសារមកជុំគ្នាសម្រាប់អាហារជួបជុំទេ? តុ Twin រៀបរួចហើយ។ ផ្ញើសារមកផេក។",
};

function seedPostEdited(data: Record<string, unknown>): boolean {
  const comments = Array.isArray(data.comments) ? data.comments : [];
  const activity = Array.isArray(data.activity) ? data.activity : [];
  return Boolean(asText(data.updatedBy) || asText(data.updatedAt) || asText(data.photoUpdatedAt) || comments.length || activity.length);
}

async function applyLphJanuaryPlan(): Promise<void> {
  const meta = await getDoc(doc(db(), "meta", "app"));
  if (meta.exists() && asText(meta.data().lphJanuaryPlan) === LPH_JANUARY_PLAN) return;
  const month = buildJanuarySeed().months.find((item) => item.brandId === "lph");
  if (!month) return;
  const existing = await getDocs(query(collection(db(), "posts"), where("monthId", "==", month.id)));
  const byId = new Map(existing.docs.map((item) => [item.id, item]));
  const keepIds = new Set(month.posts.map((post) => post.id));
  const batch = writeBatch(db());
  for (const post of month.posts) {
    const row = byId.get(post.id);
    if (row && seedPostEdited(row.data() as Record<string, unknown>)) continue;
    batch.set(doc(db(), "posts", post.id), postPayload(post));
  }
  for (const row of existing.docs) {
    if (keepIds.has(row.id)) continue;
    if (!/^lph-2027-01-\d{4}-\d{2}-\d{2}$/.test(row.id)) continue;
    if (seedPostEdited(row.data() as Record<string, unknown>)) continue;
    batch.delete(row.ref);
    batch.delete(doc(db(), "photos", row.id));
  }
  batch.set(
    doc(db(), "months", month.id),
    {
      brandId: month.brandId,
      year: month.year,
      month: month.month,
      title: month.title,
      strategy: month.strategy,
      themes: month.themes,
      notes: month.notes,
      products: month.products,
    },
    { merge: true },
  );
  for (const term of month.terms) {
    batch.set(
      doc(db(), "terms", term.id),
      { brandId: month.brandId, kind: term.kind, label: term.label, sortOrder: 200 },
      { merge: true },
    );
  }
  batch.set(doc(db(), "meta", "app"), { lphJanuaryPlan: LPH_JANUARY_PLAN, lphJanuaryPlanAt: nowIso() }, { merge: true });
  await batch.commit();
}

async function applyLphJan30Trim(): Promise<void> {
  const meta = await getDoc(doc(db(), "meta", "app"));
  if (meta.exists() && asText(meta.data().lphJan30Trim) === LPH_JAN30_TRIM) return;
  const month = buildJanuarySeed().months.find((item) => item.brandId === "lph");
  const seedPost = month?.posts.find((post) => post.postDate === "2027-01-30");
  if (!month || !seedPost) return;
  const existing = await getDocs(query(collection(db(), "posts"), where("brandId", "==", "lph")));
  const matches = existing.docs.filter((row) => asText(row.data().postDate).slice(0, 10) === "2027-01-30");
  const row =
    matches.find((item) => item.id === seedPost.id) ??
    matches.find((item) => {
      const title = asText(item.data().title);
      return title === seedPost.title || title === "One week to go: a home ready for guests";
    }) ??
    (matches.length === 1 ? matches[0] : undefined);
  if (row) {
    const data = row.data() as Record<string, unknown>;
    const captionKhmer = asText(data.captionKhmer).trim() ? LPH_JAN30_CAPTION : "";
    const captionEnglish = asText(data.captionEnglish).trim()
      ? "One week to Chinese New Year. Gloria and Luna dining sets are laid for the family reunion dinner. Message the page."
      : "";
    const activity = Array.isArray(data.activity) ? data.activity : [];
    await updateDoc(row.ref, {
      title: seedPost.title,
      theme: seedPost.theme,
      pillar: seedPost.pillar,
      format: seedPost.format,
      platforms: seedPost.platforms,
      productName: seedPost.productName,
      imageLinks: seedPost.imageLinks,
      designDirection: seedPost.designDirection,
      toneNote: seedPost.toneNote,
      captionKhmer,
      captionEnglish,
      boost: seedPost.boost,
      boostObjective: seedPost.boostObjective,
      roles: seedPost.roles,
      postTime: seedPost.postTime || "6:00 PM GMT+7",
      activity: [
        ...activity,
        {
          id: uid("ac"),
          actorName: "Sopheak",
          summary: "Replaced the 30 Jan LP Home post with the approved reunion dinner table Reel.",
          createdAt: nowIso(),
        },
      ],
    });
    const formatTerm = month.terms.find((term) => term.kind === "format" && term.label === seedPost.format);
    if (formatTerm) {
      await setDoc(
        doc(db(), "terms", formatTerm.id),
        { brandId: "lph", kind: "format", label: formatTerm.label, sortOrder: 200 },
        { merge: true },
      );
    }
  }
  await setDoc(doc(db(), "meta", "app"), { lphJan30Trim: LPH_JAN30_TRIM, lphJan30TrimAt: nowIso() }, { merge: true });
}

async function applyLphJanAdjust1(): Promise<void> {
  const meta = await getDoc(doc(db(), "meta", "app"));
  if (meta.exists() && asText(meta.data().lphJanAdjust1) === LPH_JAN_ADJUST_1) return;
  const month = buildJanuarySeed().months.find((item) => item.brandId === "lph");
  if (!month) return;
  const existing = await getDocs(query(collection(db(), "posts"), where("brandId", "==", "lph")));
  const byDate = new Map<string, typeof existing.docs>();
  for (const row of existing.docs) {
    const date = asText(row.data().postDate).slice(0, 10);
    byDate.set(date, [...(byDate.get(date) ?? []), row]);
  }
  const changedDates = ["2027-01-04", "2027-01-09", "2027-01-12", "2027-01-14", "2027-01-19", "2027-01-21", "2027-01-28"];
  for (const date of changedDates) {
    const seedPost = month.posts.find((post) => post.postDate === date);
    if (!seedPost) continue;
    const matches = byDate.get(date) ?? [];
    const row = matches.find((item) => item.id === seedPost.id) ?? (matches.length === 1 ? matches[0] : undefined);
    if (!row) continue;
    const data = row.data() as Record<string, unknown>;
    const activity = Array.isArray(data.activity) ? data.activity : [];
    const caption = LPH_JAN_ADJUST_CAPTIONS[date] ?? "";
    await updateDoc(row.ref, {
      title: seedPost.title,
      theme: seedPost.theme,
      pillar: seedPost.pillar,
      format: seedPost.format,
      platforms: seedPost.platforms,
      productName: seedPost.productName,
      imageLinks: seedPost.imageLinks,
      designDirection: seedPost.designDirection,
      toneNote: seedPost.toneNote,
      captionKhmer: asText(data.captionKhmer).trim() ? caption : "",
      captionEnglish: asText(data.captionEnglish).trim() ? seedPost.title : "",
      boost: seedPost.boost,
      boostObjective: seedPost.boostObjective,
      roles: seedPost.roles,
      postTime: seedPost.postTime,
      activity: [
        ...activity,
        {
          id: uid("ac"),
          actorName: "Sopheak",
          summary: "Updated this LP Home January post to the approved plan.",
          createdAt: nowIso(),
        },
      ],
    });
  }
  const newDate = "2027-01-15";
  const newPost = month.posts.find((post) => post.postDate === newDate);
  if (newPost && !(byDate.get(newDate) ?? []).length) {
    await setDoc(doc(db(), "posts", newPost.id), postPayload(newPost));
  }
  await setDoc(
    doc(db(), "months", month.id),
    { themes: month.themes, notes: month.notes, products: month.products },
    { merge: true },
  );
  for (const term of month.terms) {
    await setDoc(
      doc(db(), "terms", term.id),
      { brandId: month.brandId, kind: term.kind, label: term.label, sortOrder: 200 },
      { merge: true },
    );
  }
  await setDoc(doc(db(), "meta", "app"), { lphJanAdjust1: LPH_JAN_ADJUST_1, lphJanAdjust1At: nowIso() }, { merge: true });
}

async function applyLplJanuaryPlan1(): Promise<void> {
  const meta = await getDoc(doc(db(), "meta", "app"));
  if (meta.exists() && asText(meta.data().lplJanuaryPlan1) === LPL_JANUARY_PLAN_1) return;
  const month = buildJanuarySeed().months.find((item) => item.brandId === "lpl");
  if (!month) return;
  const existing = await getDocs(query(collection(db(), "posts"), where("brandId", "==", "lpl")));
  const january = existing.docs.filter((row) => {
    const date = asText(row.data().postDate).slice(0, 10);
    return asText(row.data().monthId) === month.id || date.startsWith("2027-01-");
  });
  const keepDates = new Set(month.posts.map((post) => post.postDate));
  for (const seedPost of month.posts) {
    const matches = january.filter((row) => asText(row.data().postDate).slice(0, 10) === seedPost.postDate);
    const row = matches.find((item) => item.id === seedPost.id) ?? (matches.length === 1 ? matches[0] : undefined);
    if (!row) {
      await setDoc(doc(db(), "posts", seedPost.id), postPayload(seedPost));
      continue;
    }
    const data = row.data() as Record<string, unknown>;
    const activity = Array.isArray(data.activity) ? data.activity : [];
    await updateDoc(row.ref, {
      title: seedPost.title,
      theme: seedPost.theme,
      pillar: seedPost.pillar,
      format: seedPost.format,
      platforms: seedPost.platforms,
      productName: seedPost.productName,
      imageLinks: seedPost.imageLinks,
      designDirection: seedPost.designDirection,
      toneNote: seedPost.toneNote,
      boost: seedPost.boost,
      boostObjective: seedPost.boostObjective,
      roles: seedPost.roles,
      postTime: "7:00 PM",
      activity: [
        ...activity,
        {
          id: uid("ac"),
          actorName: "Sopheak",
          summary: "Updated this Limperial Luxury January post to the approved plan.",
          createdAt: nowIso(),
        },
      ],
    });
  }
  for (const row of january) {
    const date = asText(row.data().postDate).slice(0, 10);
    if (keepDates.has(date)) continue;
    await deleteDoc(row.ref);
  }
  await setDoc(
    doc(db(), "months", month.id),
    {
      brandId: month.brandId,
      year: month.year,
      month: month.month,
      title: month.title,
      themes: month.themes,
      notes: month.notes,
      products: month.products,
    },
    { merge: true },
  );
  for (const term of month.terms) {
    await setDoc(
      doc(db(), "terms", term.id),
      { brandId: "lpl", kind: term.kind, label: term.label, sortOrder: 200 },
      { merge: true },
    );
  }
  await setDoc(doc(db(), "meta", "app"), { lplJanuaryPlan1: LPL_JANUARY_PLAN_1, lplJanuaryPlan1At: nowIso() }, { merge: true });
}

async function applyLplJanAdjust1(): Promise<void> {
  const meta = await getDoc(doc(db(), "meta", "app"));
  if (meta.exists() && asText(meta.data().lplJanAdjust1) === LPL_JAN_ADJUST_1) return;
  const month = buildJanuarySeed().months.find((item) => item.brandId === "lpl");
  if (!month) return;
  const existing = await getDocs(query(collection(db(), "posts"), where("brandId", "==", "lpl")));
  const byDate = new Map<string, typeof existing.docs>();
  for (const row of existing.docs) {
    const date = asText(row.data().postDate).slice(0, 10);
    byDate.set(date, [...(byDate.get(date) ?? []), row]);
  }
  const changedDates = ["2027-01-09", "2027-01-12", "2027-01-14", "2027-01-19", "2027-01-20", "2027-01-23", "2027-01-27", "2027-01-30"];
  for (const date of changedDates) {
    const seedPost = month.posts.find((post) => post.postDate === date);
    if (!seedPost) continue;
    const matches = byDate.get(date) ?? [];
    const row = matches.find((item) => item.id === seedPost.id) ?? (matches.length === 1 ? matches[0] : undefined);
    if (!row) {
      await setDoc(doc(db(), "posts", seedPost.id), postPayload(seedPost));
      continue;
    }
    const data = row.data() as Record<string, unknown>;
    const activity = Array.isArray(data.activity) ? data.activity : [];
    await updateDoc(row.ref, {
      title: seedPost.title,
      theme: seedPost.theme,
      pillar: seedPost.pillar,
      format: seedPost.format,
      platforms: seedPost.platforms,
      productName: seedPost.productName,
      imageLinks: seedPost.imageLinks,
      designDirection: seedPost.designDirection,
      toneNote: seedPost.toneNote,
      boost: seedPost.boost,
      boostObjective: seedPost.boostObjective,
      roles: seedPost.roles,
      postTime: "7:00 PM",
      activity: [
        ...activity,
        {
          id: uid("ac"),
          actorName: "Sopheak",
          summary: "Updated this Limperial Luxury January post to the approved plan.",
          createdAt: nowIso(),
        },
      ],
    });
  }
  await setDoc(
    doc(db(), "months", month.id),
    { themes: month.themes, notes: month.notes, products: month.products },
    { merge: true },
  );
  for (const term of month.terms) {
    await setDoc(
      doc(db(), "terms", term.id),
      { brandId: "lpl", kind: term.kind, label: term.label, sortOrder: 200 },
      { merge: true },
    );
  }
  await setDoc(doc(db(), "meta", "app"), { lplJanAdjust1: LPL_JAN_ADJUST_1, lplJanAdjust1At: nowIso() }, { merge: true });
}

function mergeTheme(current: ThemeWeek, seed: ThemeWeek | undefined): ThemeWeek {
  if (!seed) return current;
  return {
    ...current,
    summary: current.summary || seed.summary,
    message: current.message || seed.message,
    offer: current.offer || seed.offer,
    products: current.products.length > 0 ? current.products : seed.products,
    startDate: current.startDate || seed.startDate,
    endDate: current.endDate || seed.endDate,
  };
}

async function migrateCalendarRecords(): Promise<void> {
  const meta = await getDoc(doc(db(), "meta", "app"));
  if (meta.exists() && asText(meta.data().calendarRedesign) === CALENDAR_REDESIGN) return;
  const seed = buildJanuarySeed();
  const posts = await getDocs(collection(db(), "posts"));
  const batch = writeBatch(db());
  let writes = 0;
  for (const row of posts.docs) {
    const data = row.data() as Record<string, unknown>;
    const nextStatus = normalizeStatus(data.status);
    const postTime = asText(data.postTime) || recommendedPostTime(asText(data.designDirection));
    if (asText(data.status) === nextStatus && asText(data.postTime) === postTime && data.checklist && data.uploadedPhotoIds) continue;
    batch.set(
      row.ref,
      {
        status: nextStatus,
        postTime,
        checklist: data.checklist && typeof data.checklist === "object" ? data.checklist : {},
        uploadedPhotoIds: Array.isArray(data.uploadedPhotoIds) ? data.uploadedPhotoIds : [],
      },
      { merge: true },
    );
    writes += 1;
  }
  const months = await getDocs(collection(db(), "months"));
  for (const row of months.docs) {
    const data = row.data() as Record<string, unknown>;
    const current = Array.isArray(data.themes) ? data.themes.map((theme, index) => parseTheme(theme, `${row.id}-week-${index + 1}`)) : [];
    const seedMonth = seed.months.find((month) => month.id === row.id);
    const next = current.map((theme) => {
      const match = seedMonth?.themes.find((item) => item.id === theme.id || item.label === theme.label);
      return mergeTheme(theme, match);
    });
    batch.set(row.ref, { themes: next }, { merge: true });
    writes += 1;
  }
  batch.set(doc(db(), "meta", "app"), { calendarRedesign: CALENDAR_REDESIGN, calendarRedesignAt: nowIso() }, { merge: true });
  if (writes >= 0) await batch.commit();
}

async function listTeam(): Promise<TeamMember[]> {
  if (fallbackMode) return SEEDED_TEAM;
  const rows = await getDocs(collection(db(), "team"));
  if (rows.empty) return SEEDED_TEAM;
  return rows.docs
    .map((item) => ({ id: item.id, name: asText(item.data().name), sortOrder: Number(item.data().sortOrder ?? 0) }))
    .sort((left, right) => left.sortOrder - right.sortOrder || left.name.localeCompare(right.name))
    .map(({ id, name }) => ({ id, name }));
}

async function listTerms(brand: BrandId): Promise<CatalogLists> {
  if (fallbackMode) return fallbackCalendar(brand).lists;
  const rows = await getDocs(query(collection(db(), "terms"), where("brandId", "==", brand)));
  const terms: CatalogTerm[] = rows.docs
    .map((item) => ({
      id: item.id,
      kind: asText(item.data().kind) as CatalogKind,
      label: asText(item.data().label),
      sortOrder: Number(item.data().sortOrder ?? 0),
    }))
    .filter((term) => isCatalogKind(term.kind))
    .sort((left, right) => left.sortOrder - right.sortOrder || left.label.localeCompare(right.label))
    .map(({ id, kind, label }) => ({ id, kind, label }));
  return listsFromTerms(terms);
}

async function listMonths(brand: BrandId): Promise<{ summaries: MonthSummary[]; docs: Map<string, MonthDoc> }> {
  const rows = await getDocs(query(collection(db(), "months"), where("brandId", "==", brand)));
  const docs = new Map<string, MonthDoc>();
  const summaries: MonthSummary[] = [];
  for (const item of rows.docs) {
    const data = item.data();
    const month: MonthDoc = {
      brandId: brand,
      year: Number(data.year),
      month: Number(data.month),
      title: asText(data.title),
      strategy: parseStrategy(data.strategy),
      themes: Array.isArray(data.themes) ? data.themes.map((theme, index) => parseTheme(theme, `${item.id}-week-${index + 1}`)) : [],
      notes: Array.isArray(data.notes) ? data.notes : [],
      products: Array.isArray(data.products) ? data.products : [],
    };
    docs.set(item.id, month);
    summaries.push({ id: item.id, title: month.title, year: month.year, month: month.month, postCount: 0 });
  }
  summaries.sort((left, right) => left.year - right.year || left.month - right.month);
  return { summaries, docs };
}

export async function loadBrandCalendar(brand: BrandId, monthId?: string): Promise<CalendarPayload> {
  await ensureSeed();
  if (fallbackMode) return fallbackCalendar(brand, monthId);
  try {
    const [{ summaries, docs }, team, lists, postRows] = await Promise.all([
      listMonths(brand),
      listTeam(),
      listTerms(brand),
      getDocs(query(collection(db(), "posts"), where("brandId", "==", brand))),
    ]);
    const posts = postRows.docs.map((item) => mapPost(item.id, item.data() as Record<string, unknown>));
    for (const summary of summaries) summary.postCount = posts.filter((post) => post.monthId === summary.id).length;
    const chosen = monthId ? summaries.find((month) => month.id === monthId) ?? null : summaries[summaries.length - 1] ?? null;
    if (!chosen) return { brand: BRANDS[brand], team, lists, months: summaries, month: null };
    const month = docs.get(chosen.id);
    if (!month) return { brand: BRANDS[brand], team, lists, months: summaries, month: null };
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
        themes: month.themes.map((theme) => ({
          ...theme,
          summary: visibleNote(theme.summary),
          message: visibleNote(theme.message) || theme.message,
          offer: theme.offer,
        })),
        notes: month.notes.map((note) => ({ ...note, body: visibleNote(note.body) })).filter((note) => note.body),
        strategy: month.strategy,
        posts: posts.filter((post) => post.monthId === chosen.id).sort((left, right) => left.postDate.localeCompare(right.postDate) || left.id.localeCompare(right.id)),
        products: month.products.map((product) => ({ ...product, notes: visibleNote(product.notes) })),
      },
    };
  } catch (error) {
    fallbackMode = true;
    console.warn("Could not load Firestore calendar; showing the verified January 2027 data.", error);
    return fallbackCalendar(brand, monthId);
  }
}

export async function loadPulse(brand: BrandId): Promise<PulsePost[]> {
  await ensureSeed();
  if (fallbackMode) {
    const seed = buildJanuarySeed().months.find((month) => month.brandId === brand);
    return (seed?.posts ?? []).map((post) => ({
      id: post.id,
      postDate: post.postDate,
      status: post.status,
      platforms: post.platforms,
      title: post.title,
      theme: post.theme,
      productName: post.productName,
      pillar: post.pillar,
      format: post.format,
    }));
  }
  const rows = await getDocs(query(collection(db(), "posts"), where("brandId", "==", brand)));
  return rows.docs
    .map((item) => mapPost(item.id, item.data() as Record<string, unknown>))
    .sort((left, right) => left.postDate.localeCompare(right.postDate) || left.id.localeCompare(right.id))
    .map((post) => ({
      id: post.id,
      postDate: post.postDate,
      status: post.status,
      platforms: post.platforms,
      title: post.title,
      theme: post.theme,
      productName: post.productName,
      pillar: post.pillar,
      format: post.format,
    }));
}

export function summarizePulse(posts: PulsePost[]) {
  const bounds = periodBounds();
  const byStatus = { Planned: 0, "Designing / Editing": 0, Approved: 0, Posted: 0 };
  const byPlatform: Record<Platform, number> = { Facebook: 0, Instagram: 0, TikTok: 0, Telegram: 0 };
  for (const post of posts) {
    byStatus[post.status] += 1;
    for (const platform of post.platforms) byPlatform[platform] += 1;
  }
  const upcoming = posts.filter((post) => post.postDate >= bounds.weekStart && post.postDate <= bounds.weekEnd);
  return { metrics: metricsFor(posts), byStatus, byPlatform, upcoming, bounds };
}

function readPlatforms(raw: unknown): Platform[] {
  if (Array.isArray(raw)) return parsePlatforms(raw.map((item) => String(item)).join(", "));
  if (typeof raw === "string") return parsePlatforms(raw);
  return [];
}

function readMemberId(raw: unknown): string {
  if (raw == null || raw === "") return "";
  if (typeof raw !== "string" || !/^[A-Za-z0-9_-]{1,80}$/.test(raw)) throw new AppError(400, "Choose someone on the team.");
  return raw;
}

function readFullRoles(raw: unknown): RoleAssignments {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new AppError(400, "Choose someone on the team.");
  const record = raw as Record<string, unknown>;
  const roles = blankRoles();
  for (const slot of ROLE_SLOTS) {
    if (slot.id in record) roles[slot.id] = readMemberId(record[slot.id]);
  }
  return roles;
}

function readRolePatch(raw: unknown): Partial<RoleAssignments> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new AppError(400, "Choose someone on the team.");
  const record = raw as Record<string, unknown>;
  const roles: Partial<RoleAssignments> = {};
  for (const slot of ROLE_SLOTS) {
    if (slot.id in record) roles[slot.id] = readMemberId(record[slot.id]);
  }
  if (Object.keys(roles).length === 0) throw new AppError(400, "Choose someone on the team.");
  return roles;
}

function readPersonName(raw: unknown): string {
  if (typeof raw !== "string") throw new AppError(400, "Add a name.");
  const name = raw.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim();
  if (name.length < 1 || name.length > 60) throw new AppError(400, "Names can be up to 60 characters.");
  return name;
}

export function actorFrom(body: Record<string, unknown>): string {
  const name = typeof body.actorName === "string" ? body.actorName.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim() : "";
  if (name.length < 1 || name.length > 60) throw new AppError(400, "Add your name first.");
  return name;
}

export function readCreate(body: Record<string, unknown>): PostInput {
  const postDate = clip(body.postDate, 10);
  if (!isIsoDate(postDate)) throw new AppError(400, "Choose a valid date.");
  const status = normalizeStatus(clip(body.status, 40) || "Planned");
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
    postTime: clip(body.postTime, 80),
  };
}

export function readPatch(body: Record<string, unknown>): PostPatch {
  const patch: PostPatch = {};
  if ("postDate" in body) {
    const postDate = clip(body.postDate, 10);
    if (!isIsoDate(postDate)) throw new AppError(400, "Choose a valid date.");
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
    patch.status = normalizeStatus(clip(body.status, 40));
  }
  if ("postTime" in body) patch.postTime = clip(body.postTime, 80);
  if ("roles" in body) patch.roles = readRolePatch(body.roles);
  if ("checklist" in body) patch.checklist = readChecklist(body.checklist);
  if (Object.keys(patch).length === 0) throw new AppError(400, "Nothing to update.");
  return patch;
}

function readChecklist(raw: unknown): RoleChecklist {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new AppError(400, "Checklist is invalid.");
  const record = raw as Record<string, unknown>;
  const checklist: RoleChecklist = {};
  for (const slot of ROLE_SLOTS) {
    if (slot.id in record) checklist[slot.id] = record[slot.id] === true;
  }
  return checklist;
}

function knownMember(members: TeamMember[], id: string, previous = ""): string {
  if (!id) return "";
  if (members.some((member) => member.id === id)) return id;
  if (previous && id === previous) return id;
  throw new AppError(400, "Choose someone on the team.");
}

function settleRoles(roles: RoleAssignments, members: TeamMember[], format: string): RoleAssignments {
  const next = !roles.content && !roles.shoot && !roles.edit ? defaultRoles(format, members) : roles;
  return {
    content: knownMember(members, next.content),
    shoot: knownMember(members, next.shoot),
    edit: knownMember(members, next.edit),
    product: next.product,
    talent: isVideoFormat(format) ? knownMember(members, next.talent) : "",
    boost: knownMember(members, next.boost),
  };
}

function memberName(members: TeamMember[], id: string): string {
  return members.find((member) => member.id === id)?.name ?? "";
}

function subjectLine(name: string, theme = ""): string {
  const line = name.split("\n").map((part) => part.trim()).find(Boolean) || theme.trim() || "a post";
  return line.replace(/\s+/g, " ").slice(0, 80);
}

async function ensureMonth(brand: BrandId, isoDate: string): Promise<string> {
  const key = monthKey(brand, isoDate);
  if (!key) throw new AppError(400, "Choose a valid date.");
  const existing = await getDoc(doc(db(), "months", key.id));
  if (!existing.exists()) {
    await setDoc(doc(db(), "months", key.id), {
      brandId: brand,
      year: key.year,
      month: key.month,
      title: key.title,
      strategy: null,
      themes: [],
      notes: [],
      products: [],
    });
  }
  return key.id;
}

function assertWritable(): void {
  requireAuth();
  if (fallbackMode) throw new AppError(503, "Live data is unavailable. The verified January calendar is shown read-only until Firestore is reachable.");
}

export async function createEmptyMonth(brand: BrandId, year: number, month: number, actor: string): Promise<{ id: string; title: string; created: boolean }> {
  assertWritable();
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12 || year < 2024 || year > 2040) {
    throw new AppError(400, "Choose a month.");
  }
  const iso = `${year}-${String(month).padStart(2, "0")}-01`;
  const key = monthKey(brand, iso);
  if (!key) throw new AppError(400, "Choose a month.");
  const existing = await getDoc(doc(db(), "months", key.id));
  if (existing.exists()) return { id: key.id, title: key.title, created: false };
  await setDoc(doc(db(), "months", key.id), {
    brandId: brand,
    year: key.year,
    month: key.month,
    title: key.title,
    strategy: null,
    themes: [],
    notes: [],
    products: [],
  });
  await recordEvent({ kind: "edit", actor, showroom: brand, summary: `Created ${key.title}` });
  notify();
  return { id: key.id, title: key.title, created: true };
}

export async function createPost(brand: BrandId, input: PostInput, actor: string): Promise<string> {
  assertWritable();
  if (!input.productName.trim() && !input.captionKhmer.trim() && !input.theme.trim() && !input.title.trim()) {
    throw new AppError(400, "Add a product, a caption, or a theme.");
  }
  const id = crypto.randomUUID();
  const members = await listTeam();
  const roles = settleRoles(input.roles, members, input.format);
  const monthId = await ensureMonth(brand, input.postDate);
  const stamp = nowIso();
  const post: Post = {
    ...input,
    id,
    brandId: brand,
    monthId,
    roles,
    postTime: input.postTime,
    updatedBy: actor,
    updatedAt: stamp,
    photoUpdatedAt: "",
    uploadedPhotoIds: [],
    photoOrder: [],
    checklist: {},
    syncedReportKeys: [],
    comments: [],
    activity: [{ id: uid("ac"), actorName: actor, summary: `${actor} added this post.`, createdAt: stamp }],
  };
  await setDoc(doc(db(), "posts", id), postPayload(post));
  await recordEvent({ kind: "edit", actor, showroom: brand, summary: `Created a post for ${subjectLine(input.productName, input.theme)}` });
  notify();
  return id;
}

async function loadOwnedPost(brand: BrandId, id: string): Promise<Post | null> {
  const row = await getDoc(doc(db(), "posts", id));
  if (!row.exists()) return null;
  const post = mapPost(row.id, row.data() as Record<string, unknown>);
  if (post.brandId !== brand) return null;
  return post;
}

export async function updatePost(brand: BrandId, id: string, patch: PostPatch, actor: string): Promise<void> {
  assertWritable();
  const current = await loadOwnedPost(brand, id);
  if (!current) throw new AppError(404, "That post is not on this showroom.");
  const members = await listTeam();
  const nextFormat = patch.format ?? current.format;
  const nextRoles: RoleAssignments = { ...current.roles };
  if (patch.roles) {
    for (const slot of ROLE_SLOTS) {
      const value = patch.roles[slot.id];
      if (value !== undefined) nextRoles[slot.id] = knownMember(members, value, current.roles[slot.id]);
    }
  }
  if (!isVideoFormat(nextFormat)) nextRoles.talent = "";
  const nextChecklist: RoleChecklist = { ...current.checklist, ...(patch.checklist ?? {}) };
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
  if (patch.postTime !== undefined && patch.postTime !== current.postTime) details.push("post time");
  if (patch.platforms && patch.platforms.join(", ") !== current.platforms.join(", ")) details.push("platforms");
  if (patch.checklist) {
    for (const slot of ROLE_SLOTS) {
      if (Boolean(nextChecklist[slot.id]) === Boolean(current.checklist[slot.id])) continue;
      lines.push(nextChecklist[slot.id] ? `${actor} marked ${slot.label} done.` : `${actor} reopened ${slot.label}.`);
    }
  }
  if (details.length) lines.push(`${actor} updated the ${details.join(", ")}.`);
  if (lines.length === 0) return;

  const next: Post = {
    ...current,
    ...patch,
    roles: nextRoles,
    checklist: nextChecklist,
    platforms: patch.platforms ?? current.platforms,
    monthId: current.monthId,
    updatedBy: actor,
    updatedAt: nowIso(),
    activity: [
      ...current.activity.slice().reverse(),
      ...lines.map((summary) => ({ id: uid("ac"), actorName: actor, summary, createdAt: nowIso() })),
    ],
  };
  if (patch.postDate && patch.postDate !== current.postDate) {
    next.monthId = await ensureMonth(brand, patch.postDate);
    next.postDate = patch.postDate;
  }
  await setDoc(doc(db(), "posts", id), postPayload(next));
  const label = subjectLine(current.productName, current.theme);
  const statusChanged = Boolean(patch.status && patch.status !== current.status);
  const summary =
    statusChanged && lines.length > 1
      ? `Edited ${label} and moved it to ${patch.status}`
      : statusChanged
        ? `Moved ${label} to ${patch.status}`
        : `Edited ${label}`;
  await recordEvent({ kind: "edit", actor, showroom: brand, summary });
  notify();
}

export async function deletePost(brand: BrandId, id: string, actor: string): Promise<void> {
  assertWritable();
  const current = await loadOwnedPost(brand, id);
  if (!current) throw new AppError(404, "That post is not on this showroom.");
  await deleteDoc(doc(db(), "posts", id));
  await deleteDoc(doc(db(), "photos", id)).catch(() => undefined);
  photoCache.delete(id);
  await recordEvent({
    kind: "edit",
    actor,
    showroom: brand,
    summary: `Deleted ${subjectLine(current.productName, current.theme)}`,
  });
  notify();
}

export async function deleteEmptyMonth(brand: BrandId, id: string, actor: string): Promise<void> {
  assertWritable();
  const current = await getDoc(doc(db(), "months", id));
  if (!current.exists() || current.data().brandId !== brand) throw new AppError(400, "Only an empty month can be removed.");
  const posts = await getDocs(query(collection(db(), "posts"), where("monthId", "==", id)));
  if (!posts.empty) throw new AppError(400, "Only an empty month can be removed.");
  await deleteDoc(doc(db(), "months", id));
  await recordEvent({
    kind: "edit",
    actor,
    showroom: brand,
    summary: `Removed ${asText(current.data().title) || "an empty month"}`,
  });
  notify();
}

export async function addComment(brand: BrandId, postId: string, author: string, body: string): Promise<void> {
  assertWritable();
  const text = body.replace(/\u0000/g, "").trim();
  if (text.length < 1 || text.length > 2000) throw new AppError(400, "Write a comment of up to 2000 characters.");
  const post = await loadOwnedPost(brand, postId);
  if (!post) throw new AppError(404, "That post is not on this showroom.");
  post.comments.push({ id: uid("cm"), authorName: author, body: text, createdAt: nowIso() });
  await setDoc(doc(db(), "posts", postId), postPayload(post));
  await recordEvent({
    kind: "edit",
    actor: author,
    showroom: brand,
    summary: `Commented on ${subjectLine(post.productName, post.theme)}`,
  });
  notify();
}

export type MonthImportSummary = {
  id: string;
  title: string;
  posts: number;
  products: number;
  exists: boolean;
};

async function rememberTerms(brand: BrandId, posts: { format: string; pillar: string; theme: string }[]): Promise<void> {
  const existing = await listTerms(brand);
  const buckets: Record<CatalogKind, CatalogTerm[]> = {
    format: existing.formats,
    pillar: existing.pillars,
    theme: existing.themes,
  };
  for (const kind of CATALOG_KINDS) {
    const seen = new Set(buckets[kind].map((term) => term.label.toLowerCase()));
    for (const post of posts) {
      const label = post[kind].replace(/\s+/g, " ").trim();
      const key = label.toLowerCase();
      if (!label || seen.has(key) || buckets[kind].length >= 80) continue;
      seen.add(key);
      const id = uid("ct");
      await setDoc(doc(db(), "terms", id), { brandId: brand, kind, label, sortOrder: buckets[kind].length + 1 });
      buckets[kind].push({ id, kind, label });
    }
  }
}

async function insertImportedMonth(brand: BrandId, month: ParsedMonth, id: string, includeContext: boolean, members: TeamMember[]): Promise<void> {
  const existing = await getDoc(doc(db(), "months", id));
  const current = existing.exists() ? (existing.data() as MonthDoc) : null;
  const products: Product[] = includeContext
    ? month.products.map((product, index) => productFromParsed(product, `${id}-prod-${String(index + 1).padStart(2, "0")}`))
    : current?.products ?? [];
  await setDoc(doc(db(), "months", id), {
    brandId: brand,
    year: month.year,
    month: month.month,
    title: month.title,
    strategy: includeContext ? current?.strategy ?? null : current?.strategy ?? null,
    themes: includeContext ? month.themes.map((theme) => parseTheme({ ...theme, id: uid("th") })) : current?.themes ?? [],
    notes: includeContext
      ? month.notes.map(visibleNote).filter(Boolean).map((body) => ({ id: uid("nt"), body }))
      : current?.notes ?? [],
    products,
  });
  if (includeContext && existing.exists()) {
    const oldPosts = await getDocs(query(collection(db(), "posts"), where("monthId", "==", id)));
    for (const item of oldPosts.docs) await deleteDoc(item.ref);
  }
  for (const input of month.posts) {
    const roles = defaultRoles(input.format, members);
    const postId = crypto.randomUUID();
    const stamp = nowIso();
    const post: Post = {
      ...input,
      id: postId,
      brandId: brand,
      monthId: id,
      roles,
      postTime: input.postTime || recommendedPostTime(input.designDirection),
      updatedBy: "",
      updatedAt: stamp,
      photoUpdatedAt: "",
      uploadedPhotoIds: [],
      photoOrder: [],
      checklist: {},
      syncedReportKeys: [],
      comments: [],
      activity: [],
    };
    await setDoc(doc(db(), "posts", postId), postPayload(post));
  }
  await rememberTerms(brand, month.posts);
}

function productFromParsed(product: ParsedProduct, id: string): Product {
  return {
    id,
    role: product.role,
    usedOn: product.usedOn,
    code: "",
    name: product.name,
    className: product.className,
    maker: product.maker,
    sizeLabel: "",
    salesPrice: "",
    promotion: "",
    promoPrice: "",
    stockQty: "",
    agingDays: "",
    location: "",
    imageUrl: product.imageUrl,
    notes: visibleNote(product.notes),
  };
}

export async function importCalendar(brand: BrandId, parsed: ParsedFile, mode: "preview" | "create" | "append" | "replace", actor = "") {
  await ensureSeed();
  const existingIds = new Set<string>();
  if (!fallbackMode) {
    const months = await getDocs(query(collection(db(), "months"), where("brandId", "==", brand)));
    for (const item of months.docs) existingIds.add(item.id);
  } else {
    existingIds.add(`${brand}-2027-01`);
  }
  const months: MonthImportSummary[] = parsed.months.map((month) => {
    const id = `${brand}-${month.year}-${String(month.month).padStart(2, "0")}`;
    return { id, title: month.title, posts: month.posts.length, products: month.products.length, exists: existingIds.has(id) };
  });
  if (mode === "preview") return { preview: true as const, months, warnings: parsed.warnings };
  assertWritable();
  if (mode === "create" && months.some((month) => month.exists)) {
    return { conflict: true as const, months, warnings: parsed.warnings };
  }
  const members = await listTeam();
  for (const month of parsed.months) {
    const id = `${brand}-${month.year}-${String(month.month).padStart(2, "0")}`;
    const exists = existingIds.has(id);
    if (mode === "replace" && exists) {
      const oldPosts = await getDocs(query(collection(db(), "posts"), where("monthId", "==", id)));
      for (const item of oldPosts.docs) await deleteDoc(item.ref);
      await deleteDoc(doc(db(), "months", id));
    }
    const full = mode === "replace" || mode === "create" || !exists;
    const stored = full ? month : { ...month, themes: [], notes: [], products: [] };
    await insertImportedMonth(brand, stored, id, full, members);
    const verb = mode === "replace" && exists ? "Replaced" : exists ? "Added posts to" : "Imported";
    if (actor) await recordEvent({ kind: "edit", actor, showroom: brand, summary: `${verb} ${month.title}` });
  }
  notify();
  return { ok: true as const, months, warnings: parsed.warnings };
}

export async function addTeamMember(rawName: unknown): Promise<TeamMember> {
  assertWritable();
  requireAdmin();
  const name = readPersonName(rawName);
  const existing = await listTeam();
  if (existing.length >= 40) throw new AppError(400, "The team list is full.");
  if (existing.some((member) => member.name.toLowerCase() === name.toLowerCase())) {
    throw new AppError(400, "That name is already on the team.");
  }
  const id = uid("tm");
  await setDoc(doc(db(), "team", id), { name, sortOrder: existing.length + 1 });
  notify();
  return { id, name };
}

export async function renameTeamMember(id: string, rawName: unknown): Promise<void> {
  assertWritable();
  requireAdmin();
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(id)) throw new AppError(404, "That person is not on the team.");
  const name = readPersonName(rawName);
  const existing = await listTeam();
  if (!existing.some((member) => member.id === id)) throw new AppError(404, "That person is not on the team.");
  if (existing.some((member) => member.id !== id && member.name.toLowerCase() === name.toLowerCase())) {
    throw new AppError(400, "That name is already on the team.");
  }
  await setDoc(doc(db(), "team", id), { name }, { merge: true });
  notify();
}

export async function removeTeamMember(id: string): Promise<void> {
  assertWritable();
  requireAdmin();
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(id)) throw new AppError(404, "That person is not on the team.");
  const existing = await listTeam();
  if (!existing.some((member) => member.id === id)) throw new AppError(404, "That person is not on the team.");
  await deleteDoc(doc(db(), "team", id));
  notify();
}

function readTermLabel(kind: CatalogKind, raw: unknown): string {
  const max = kind === "theme" ? 400 : 120;
  if (typeof raw !== "string") throw new AppError(400, "Add a name.");
  const label = raw.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
  if (label.length < 1) throw new AppError(400, "Add a name.");
  return label;
}

export async function addTerm(brand: BrandId, kind: CatalogKind, rawLabel: unknown): Promise<CatalogTerm> {
  assertWritable();
  requireAdmin();
  const label = readTermLabel(kind, rawLabel);
  const existing = await listTerms(brand);
  const bucket = kind === "format" ? existing.formats : kind === "pillar" ? existing.pillars : existing.themes;
  if (bucket.length >= 80) throw new AppError(400, "That list is full.");
  if (bucket.some((term) => term.label.toLowerCase() === label.toLowerCase())) {
    throw new AppError(400, "That name is already in the list.");
  }
  const id = uid("ct");
  await setDoc(doc(db(), "terms", id), { brandId: brand, kind, label, sortOrder: bucket.length + 1 });
  notify();
  return { id, kind, label };
}

export async function renameTerm(brand: BrandId, id: string, rawLabel: unknown): Promise<void> {
  assertWritable();
  requireAdmin();
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(id)) throw new AppError(404, "That entry is not on this showroom.");
  const row = await getDoc(doc(db(), "terms", id));
  if (!row.exists() || row.data().brandId !== brand || !isCatalogKind(row.data().kind)) {
    throw new AppError(404, "That entry is not on this showroom.");
  }
  const kind = row.data().kind as CatalogKind;
  const current = asText(row.data().label);
  const label = readTermLabel(kind, rawLabel);
  if (label === current) return;
  const lists = await listTerms(brand);
  const bucket = kind === "format" ? lists.formats : kind === "pillar" ? lists.pillars : lists.themes;
  if (bucket.some((term) => term.id !== id && term.label.toLowerCase() === label.toLowerCase())) {
    throw new AppError(400, "That name is already in the list.");
  }
  const posts = await getDocs(query(collection(db(), "posts"), where("brandId", "==", brand)));
  for (const item of posts.docs) {
    const post = mapPost(item.id, item.data() as Record<string, unknown>);
    if (post[kind] !== current) continue;
    post[kind] = label;
    post.updatedAt = nowIso();
    await setDoc(doc(db(), "posts", post.id), postPayload(post));
  }
  await setDoc(doc(db(), "terms", id), { label }, { merge: true });
  notify();
}

export async function removeTerm(brand: BrandId, id: string, confirm: boolean): Promise<{ ok: true } | { used: number; label: string }> {
  assertWritable();
  requireAdmin();
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(id)) throw new AppError(404, "That entry is not on this showroom.");
  const row = await getDoc(doc(db(), "terms", id));
  if (!row.exists() || row.data().brandId !== brand || !isCatalogKind(row.data().kind)) {
    throw new AppError(404, "That entry is not on this showroom.");
  }
  const kind = row.data().kind as CatalogKind;
  const label = asText(row.data().label);
  const posts = await getDocs(query(collection(db(), "posts"), where("brandId", "==", brand)));
  const used = posts.docs.filter((item) => asText(item.data()[kind]) === label).length;
  if (used > 0 && !confirm) return { used, label };
  await deleteDoc(doc(db(), "terms", id));
  notify();
  return { ok: true };
}

export async function searchPosts(brand: BrandId, queryText: string): Promise<{ id: string; monthId: string; postDate: string; title: string; theme: string }[]> {
  const needle = queryText.trim().toLowerCase();
  if (needle.length < 2) return [];
  await ensureSeed();
  const posts = fallbackMode
    ? fallbackCalendar(brand).month?.posts ?? []
    : (await getDocs(query(collection(db(), "posts"), where("brandId", "==", brand)))).docs.map((item) =>
        mapPost(item.id, item.data() as Record<string, unknown>),
      );
  return posts
    .filter((post) =>
      [post.productName, post.theme, post.pillar, post.captionEnglish, post.captionKhmer, post.title].join("\n").toLowerCase().includes(needle),
    )
    .sort((left, right) => right.postDate.localeCompare(left.postDate))
    .slice(0, 8)
    .map((post) => ({
      id: post.id,
      monthId: post.monthId,
      postDate: post.postDate,
      title: post.productName.split("\n")[0] || post.theme || post.title || "Post",
      theme: post.theme,
    }));
}

function readShowroom(value: unknown): BriefShowroom {
  const text = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (text === "lpl" || text === "limperial luxury") return "lpl";
  if (text === "lph" || text === "lp home") return "lph";
  if (text === "both" || text === "") return "both";
  throw new AppError(400, "Tag an item as Limperial Luxury, LP Home, or Both.");
}

function safeHttpUrl(raw: unknown): string {
  const value = clip(raw, 500).trim();
  if (!value) return "";
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new AppError(400, "Source links must be http or https.");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new AppError(400, "Source links must be http or https.");
  }
  return url.toString();
}

function readItem(raw: unknown): Omit<BriefItem, "id"> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new AppError(400, "Each brief item must be an object.");
  const item = raw as Record<string, unknown>;
  if (!isBriefCategory(item.category)) throw new AppError(400, "Each item needs a category.");
  const title = clip(item.title, 200).replace(/\s+/g, " ").trim();
  if (!title) throw new AppError(400, "Each item needs a headline.");
  const publishedOn = clip(item.publishedOn, 10).trim();
  if (publishedOn && !isIsoDate(publishedOn)) throw new AppError(400, "Use a real publish date.");
  return {
    category: item.category,
    title,
    summary: clip(item.summary, 600).trim(),
    takeaway: clip(item.takeaway, 600).trim(),
    showroom: readShowroom(item.showroom),
    publishedOn,
    sourceUrl: safeHttpUrl(item.sourceUrl),
    sourceLabel: clip(item.sourceLabel, 120).replace(/\s+/g, " ").trim(),
  };
}

function mapBrief(date: string, raw: Record<string, unknown>): MorningBrief {
  const items = Array.isArray(raw.items)
    ? raw.items
        .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
        .map((item, index) => {
          const category = asText(item.category);
          return {
            id: asText(item.id) || `bi-${index}`,
            category: isBriefCategory(category) ? category : ("trends" as BriefCategory),
            title: asText(item.title),
            summary: asText(item.summary),
            takeaway: asText(item.takeaway),
            showroom: (asText(item.showroom) || "both") as BriefShowroom,
            publishedOn: asText(item.publishedOn).slice(0, 10),
            sourceUrl: asText(item.sourceUrl),
            sourceLabel: asText(item.sourceLabel),
          } satisfies BriefItem;
        })
    : [];
  const notes = Array.isArray(raw.notes)
    ? raw.notes
        .filter((item): item is BriefNote => Boolean(item) && typeof item === "object")
        .map((item) => ({
          id: asText(item.id),
          authorName: asText(item.authorName),
          body: asText(item.body),
          createdAt: asText(item.createdAt),
        }))
    : [];
  return { date, summary: asText(raw.summary), items, notes };
}

export async function listBriefDates(): Promise<{ dates: string[]; latest: string | null }> {
  await ensureSeed();
  if (fallbackMode) return { dates: [], latest: null };
  const rows = await getDocs(collection(db(), "briefs"));
  const dates = rows.docs.map((item) => item.id).filter(isIsoDate).sort().reverse();
  return { dates, latest: dates[0] ?? null };
}

export async function loadBrief(date: string): Promise<MorningBrief | null> {
  if (!isIsoDate(date)) throw new AppError(400, "Choose a valid date.");
  await ensureSeed();
  if (fallbackMode) return null;
  const row = await getDoc(doc(db(), "briefs", date));
  if (!row.exists()) return null;
  return mapBrief(date, row.data() as Record<string, unknown>);
}

export async function upsertBrief(body: Record<string, unknown>): Promise<MorningBrief> {
  assertWritable();
  const date = clip(body.date, 10);
  if (!isIsoDate(date)) throw new AppError(400, "Choose a valid date.");
  const summary = clip(body.summary, 600).trim();
  if (!Array.isArray(body.items)) throw new AppError(400, "Send the day's items.");
  if (body.items.length > 40) throw new AppError(400, "A brief can hold up to 40 items.");
  const items = body.items.map((item) => ({ ...readItem(item), id: uid("bi") }));
  const actor = typeof body.actorName === "string" ? body.actorName.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60) : "";
  const existing = await getDoc(doc(db(), "briefs", date));
  const notes = existing.exists() && Array.isArray(existing.data().notes) ? existing.data().notes : [];
  await setDoc(doc(db(), "briefs", date), { summary, items, notes, updatedAt: nowIso() });
  const when = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );
  await recordEvent({
    kind: "edit",
    actor: actor || "Morning Brief",
    showroom: "both",
    summary: `${existing.exists() ? "Updated" : "Published"} the Morning Brief for ${when}`,
  });
  notify();
  const saved = await loadBrief(date);
  if (!saved) throw new AppError(500, "Could not save that brief.");
  return saved;
}

export async function addBriefNote(date: string, author: string, body: string): Promise<void> {
  assertWritable();
  if (!isIsoDate(date)) throw new AppError(400, "Choose a valid date.");
  const text = body.replace(/\u0000/g, "").trim();
  if (text.length < 1 || text.length > 2000) throw new AppError(400, "Write a note of up to 2000 characters.");
  const row = await getDoc(doc(db(), "briefs", date));
  if (!row.exists()) throw new AppError(404, "No brief on that date.");
  const notes = Array.isArray(row.data().notes) ? [...row.data().notes] : [];
  notes.push({ id: uid("bn"), authorName: author, body: text, createdAt: nowIso() });
  await setDoc(doc(db(), "briefs", date), { notes, updatedAt: nowIso() }, { merge: true });
  const when = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );
  await recordEvent({
    kind: "edit",
    actor: author,
    showroom: "both",
    summary: `Added a note on the Morning Brief for ${when}`,
  });
  notify();
}

export async function searchBriefs(queryText: string): Promise<{ date: string; title: string; summary: string; showroom: BriefShowroom }[]> {
  const needle = queryText.trim().toLowerCase();
  if (needle.length < 2 || fallbackMode) return [];
  const rows = await getDocs(collection(db(), "briefs"));
  const hits: { date: string; title: string; summary: string; showroom: BriefShowroom }[] = [];
  for (const row of rows.docs) {
    const brief = mapBrief(row.id, row.data() as Record<string, unknown>);
    for (const item of brief.items) {
      if ([item.title, item.summary, item.takeaway].join("\n").toLowerCase().includes(needle)) {
        hits.push({ date: brief.date, title: item.title, summary: item.summary, showroom: item.showroom });
      }
    }
  }
  return hits.sort((left, right) => right.date.localeCompare(left.date)).slice(0, 8);
}

export async function loadPerformance(showroom: BrandId): Promise<PerfSnapshot> {
  await ensureSeed();
  if (fallbackMode) return PERFORMANCE_SEED[showroom];
  const row = await getDoc(doc(db(), "performance", showroom));
  if (row.exists()) {
    const read = readSnapshot(showroom, row.data().snapshot);
    if ("snapshot" in read) return read.snapshot;
  }
  const seed = PERFORMANCE_SEED[showroom];
  if (canWritePerformance()) {
    await setDoc(doc(db(), "performance", showroom), { snapshot: seed, updatedAt: nowIso() });
  }
  return seed;
}

export async function savePerformance(showroom: BrandId, value: unknown, actor: string): Promise<PerfSnapshot> {
  assertWritable();
  if (!canWritePerformance()) throw new AppError(403, "Meta performance snapshots can only be updated by the daily sync.");
  const read = readSnapshot(showroom, value);
  if ("error" in read) throw new AppError(400, read.error);
  await setDoc(doc(db(), "performance", showroom), { snapshot: read.snapshot, updatedAt: nowIso() });
  await recordEvent({
    kind: "edit",
    actor,
    showroom,
    summary: "Updated Social & Ad Performance",
  });
  notify();
  return read.snapshot;
}

const PHOTO_STORE_MAX = 700_000;

export async function compressPhoto(file: File): Promise<{ dataUrl: string; contentType: string }> {
  const bitmap = await createImageBitmap(file);
  const maxEdge = 1600;
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new AppError(400, "Could not read that photo.");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  let quality = 0.82;
  let dataUrl = canvas.toDataURL("image/jpeg", quality);
  while (dataUrl.length > PHOTO_STORE_MAX && quality > 0.45) {
    quality -= 0.1;
    dataUrl = canvas.toDataURL("image/jpeg", quality);
  }
  if (dataUrl.length > PHOTO_STORE_MAX) throw new AppError(413, "Use a smaller photo, or add a Google Drive link instead.");
  return { dataUrl, contentType: "image/jpeg" };
}

function photoDocId(postId: string, photoId: string): string {
  return photoId === "legacy" || photoId === postId ? postId : `${postId}__${photoId}`;
}

export async function listPostPhotos(postId: string): Promise<{ id: string; url: string }[]> {
  if (fallbackMode || !firebaseConfigured()) return [];
  const postRow = await getDoc(doc(db(), "posts", postId));
  const ids = postRow.exists() ? mapPhotoIds(postRow.data().uploadedPhotoIds) : [];
  const photos: { id: string; url: string }[] = [];
  const legacy = await getDoc(doc(db(), "photos", postId));
  if (legacy.exists() && asText(legacy.data().dataUrl)) {
    photos.push({ id: "legacy", url: asText(legacy.data().dataUrl) });
    photoCache.set(postId, asText(legacy.data().dataUrl));
  }
  for (const id of ids) {
    const row = await getDoc(doc(db(), "photos", photoDocId(postId, id)));
    const url = row.exists() ? asText(row.data().dataUrl) : "";
    if (url) photos.push({ id, url });
  }
  return photos;
}

function storedActivity(raw: Record<string, unknown>): unknown[] {
  return Array.isArray(raw.activity) ? raw.activity : [];
}

async function uploadIdsForOrder(postId: string, uploadedPhotoIds: string[]): Promise<string[]> {
  const ids = [...uploadedPhotoIds];
  const legacy = await getDoc(doc(db(), "photos", postId));
  if (legacy.exists() && asText(legacy.data().dataUrl) && !ids.includes("legacy")) ids.unshift("legacy");
  return ids;
}

export async function savePostPhoto(postId: string, file: File, actor: string, replaceId = "", replaceLink = ""): Promise<void> {
  assertWritable();
  const postRow = await getDoc(doc(db(), "posts", postId));
  if (!postRow.exists()) throw new AppError(404, "That post is gone.");
  const photo = await compressPhoto(file);
  const stamp = nowIso();
  const post = mapPost(postRow.id, postRow.data() as Record<string, unknown>);
  photoCache.delete(postId);
  const replacing = Boolean(replaceId || replaceLink);
  if (replaceLink) {
    if (!galleryImages(post.imageLinks).some((image) => image.id === replaceLink)) {
      throw new AppError(404, "That photo link is gone.");
    }
    const id = uid("ph").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 80);
    const photoRef = doc(db(), "photos", photoDocId(postId, id));
    await setDoc(photoRef, { ...photo, postId, updatedAt: stamp });
    const legacyIds = await uploadIdsForOrder(postId, []);
    try {
      await runTransaction(db(), async (tx) => {
        const row = await tx.get(doc(db(), "posts", postId));
        if (!row.exists()) throw new AppError(404, "That post is gone.");
        const current = mapPost(row.id, row.data() as Record<string, unknown>);
        if (!galleryImages(current.imageLinks).some((image) => image.id === replaceLink)) {
          throw new AppError(409, "That photo link is gone.");
        }
        const imageLinks = removeImageLink(current.imageLinks, replaceLink);
        const uploadedPhotoIds = current.uploadedPhotoIds.includes(id) ? current.uploadedPhotoIds : [...current.uploadedPhotoIds, id];
        const previousIds = [...legacyIds.filter((item) => item === "legacy"), ...current.uploadedPhotoIds];
        const mapped = normalizePhotoOrder(current.photoOrder, previousIds, current.imageLinks).map((key) =>
          key === photoLinkKey(replaceLink) ? photoUploadKey(id) : key,
        );
        const photoOrder = normalizePhotoOrder(mapped, [...previousIds, id], imageLinks);
        tx.update(doc(db(), "posts", postId), {
          imageLinks,
          uploadedPhotoIds,
          photoOrder,
          photoUpdatedAt: stamp,
          activity: [
            ...storedActivity(row.data() as Record<string, unknown>),
            { id: uid("ac"), actorName: actor, summary: "replaced a photo", createdAt: stamp },
          ],
        });
      });
    } catch (error) {
      await deleteDoc(photoRef).catch(() => undefined);
      throw error;
    }
  } else if (replaceId === "legacy" || replaceId === postId) {
    await setDoc(doc(db(), "photos", postId), { ...photo, updatedAt: stamp });
    await updateDoc(doc(db(), "posts", postId), {
      photoUpdatedAt: stamp,
      activity: [
        ...storedActivity(postRow.data() as Record<string, unknown>),
        { id: uid("ac"), actorName: actor, summary: "replaced a photo", createdAt: stamp },
      ],
    });
  } else if (replaceId) {
    await setDoc(doc(db(), "photos", photoDocId(postId, replaceId)), { ...photo, postId, updatedAt: stamp });
    await updateDoc(doc(db(), "posts", postId), {
      photoUpdatedAt: stamp,
      activity: [
        ...storedActivity(postRow.data() as Record<string, unknown>),
        { id: uid("ac"), actorName: actor, summary: "replaced a photo", createdAt: stamp },
      ],
    });
  } else {
    const id = uid("ph").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 80);
    await setDoc(doc(db(), "photos", photoDocId(postId, id)), { ...photo, postId, updatedAt: stamp });
    const uploadedPhotoIds = [...post.uploadedPhotoIds, id];
    const uploadIds = await uploadIdsForOrder(postId, uploadedPhotoIds);
    await updateDoc(doc(db(), "posts", postId), {
      uploadedPhotoIds,
      photoOrder: [...normalizePhotoOrder(post.photoOrder, uploadIds.filter((item) => item !== id), post.imageLinks), photoUploadKey(id)],
      photoUpdatedAt: stamp,
      activity: [
        ...storedActivity(postRow.data() as Record<string, unknown>),
        { id: uid("ac"), actorName: actor, summary: "added a photo", createdAt: stamp },
      ],
    });
  }
  await recordEvent({
    kind: "edit",
    actor,
    showroom: post.brandId,
    summary: `${replacing ? "Replaced" : "Uploaded"} a photo for ${subjectLine(post.productName, post.theme)}`,
  });
  notify();
}

export async function savePhotoOrder(postId: string, photoOrder: string[]): Promise<void> {
  assertWritable();
  const postRow = await getDoc(doc(db(), "posts", postId));
  if (!postRow.exists()) throw new AppError(404, "That post is gone.");
  const post = mapPost(postRow.id, postRow.data() as Record<string, unknown>);
  const uploadIds = await uploadIdsForOrder(postId, post.uploadedPhotoIds);
  await updateDoc(doc(db(), "posts", postId), {
    photoOrder: normalizePhotoOrder(mapPhotoOrder(photoOrder), uploadIds, post.imageLinks),
  });
  notify();
}

export async function savePostPhotos(postId: string, files: File[], actor: string): Promise<void> {
  for (const file of files) await savePostPhoto(postId, file, actor);
}

export async function deletePostPhoto(postId: string, actor: string, photoId = ""): Promise<void> {
  assertWritable();
  const postRow = await getDoc(doc(db(), "posts", postId));
  if (!postRow.exists()) throw new AppError(404, "That post is gone.");
  const post = mapPost(postRow.id, postRow.data() as Record<string, unknown>);
  photoCache.delete(postId);
  if (!photoId || photoId === "legacy" || photoId === postId) {
    await deleteDoc(doc(db(), "photos", postId)).catch(() => undefined);
  }
  if (photoId && photoId !== "legacy" && photoId !== postId) {
    await deleteDoc(doc(db(), "photos", photoDocId(postId, photoId))).catch(() => undefined);
    post.uploadedPhotoIds = post.uploadedPhotoIds.filter((id) => id !== photoId);
  } else if (!photoId) {
    for (const id of post.uploadedPhotoIds) await deleteDoc(doc(db(), "photos", photoDocId(postId, id))).catch(() => undefined);
    post.uploadedPhotoIds = [];
  }
  const remaining = await listPostPhotos(postId);
  const photoUpdatedAt = !photoId ? "" : remaining.length > 0 || post.uploadedPhotoIds.length > 0 ? nowIso() : "";
  const uploadIds = remaining.map((item) => item.id);
  await updateDoc(doc(db(), "posts", postId), {
    uploadedPhotoIds: post.uploadedPhotoIds,
    photoOrder: normalizePhotoOrder(post.photoOrder, uploadIds, post.imageLinks),
    photoUpdatedAt,
    activity: [
      ...storedActivity(postRow.data() as Record<string, unknown>),
      { id: uid("ac"), actorName: actor, summary: "removed a photo", createdAt: nowIso() },
    ],
  });
  await recordEvent({
    kind: "edit",
    actor,
    showroom: post.brandId,
    summary: `Removed a photo from ${subjectLine(post.productName, post.theme)}`,
  });
  notify();
}

export async function loadPhotoUrl(postId: string): Promise<string> {
  const cached = photoCache.get(postId);
  if (cached) return cached;
  const photos = await listPostPhotos(postId);
  const url = photos[0]?.url ?? "";
  if (url) photoCache.set(postId, url);
  return url;
}

export async function loadGalleryThumb(post: Post): Promise<string> {
  const photos = post.photoUpdatedAt || post.uploadedPhotoIds.length > 0 ? await listPostPhotos(post.id) : [];
  const order = normalizePhotoOrder(post.photoOrder, photos.map((photo) => photo.id), post.imageLinks);
  const first = order[0] ?? "";
  if (first.startsWith("u:")) {
    const id = first.slice(2);
    return photos.find((photo) => photo.id === id)?.url ?? photos[0]?.url ?? "";
  }
  if (first.startsWith("l:")) {
    const id = first.slice(2);
    const image = galleryImages(post.imageLinks).find((item) => item.id === id);
    return image?.thumb ?? "";
  }
  return photos[0]?.url ?? galleryImages(post.imageLinks)[0]?.thumb ?? "";
}

export async function saveMonthThemes(brand: BrandId, monthId: string, themes: ThemeWeek[], actor: string): Promise<void> {
  assertWritable();
  requireAdmin();
  const row = await getDoc(doc(db(), "months", monthId));
  if (!row.exists() || row.data().brandId !== brand) throw new AppError(404, "That month is not on this showroom.");
  const next = themes.map((theme, index) => parseTheme(theme, `${monthId}-week-${index + 1}`)).filter((theme) => theme.label.trim());
  await setDoc(doc(db(), "months", monthId), { themes: next }, { merge: true });
  await recordEvent({ kind: "edit", actor, showroom: brand, summary: `Updated campaign cards for ${asText(row.data().title) || "a month"}` });
  notify();
}

function taskTitle(task: ReportTask): string {
  return task.title.trim();
}

function isBoostTask(task: ReportTask): boolean {
  const title = taskTitle(task);
  return /^boost\s*:/i.test(title) || /^boost\b/i.test(title) || /^launch\s*\/\s*boost\b/i.test(title);
}

function isPublishTask(task: ReportTask, email: string): boolean {
  if (!isAdsReporter(email) && greetingName(email) !== "Vakhim") return false;
  return /^publish\b/i.test(taskTitle(task));
}

function reportTaskKey(report: DailyReport, task: ReportTask): string {
  return `${report.date}|${report.ownerEmail}|${task.id || task.calendarPostId}|${taskTitle(task).slice(0, 80)}`;
}

export async function syncEveningReportToCalendar(report: DailyReport): Promise<void> {
  if (!report.eveningSubmittedAt) return;
  const members = await listTeam();
  const who = greetingName(report.ownerEmail, report.ownerName);
  const member = members.find((item) => item.name.toLowerCase() === who.toLowerCase());
  for (const task of report.eveningTasks) {
    if (task.status !== "Done" || !task.calendarPostId) continue;
    const key = reportTaskKey(report, task);
    const ref = doc(db(), "posts", task.calendarPostId);
    await runTransaction(db(), async (tx) => {
      const row = await tx.get(ref);
      if (!row.exists()) return;
      const post = mapPost(row.id, row.data() as Record<string, unknown>);
      if (post.syncedReportKeys.includes(key)) return;
      const lines: string[] = [];
      const patch: Record<string, unknown> = {};
      if (isPublishTask(task, report.ownerEmail)) {
        if (post.status !== "Posted") {
          patch.status = "Posted";
          lines.push(`${who} marked this Posted from the evening report.`);
        }
      } else if (isBoostTask(task)) {
        if (!post.checklist.boost) {
          patch.checklist = { ...post.checklist, boost: true };
          lines.push(`${who} marked Boost done from the evening report.`);
        }
      } else if (who === "Vakhim") {
        if (!post.checklist.content) {
          patch.checklist = { ...post.checklist, content: true };
          lines.push(`${who} marked Caption done from the evening report.`);
        }
      } else if (member) {
        const slots = ROLE_SLOTS.filter((slot) => post.roles[slot.id] === member.id).map((slot) => slot.id);
        const checklist = { ...post.checklist };
        for (const slot of slots) {
          if (checklist[slot]) continue;
          checklist[slot] = true;
          const label = ROLE_SLOTS.find((item) => item.id === slot)?.label ?? slot;
          lines.push(`${who} marked ${label} done from the evening report.`);
        }
        if (lines.length) patch.checklist = checklist;
      }
      const syncedReportKeys = [...post.syncedReportKeys, key];
      const activity = [
        ...post.activity.slice().reverse(),
        ...lines.map((summary) => ({ id: uid("ac"), actorName: who || report.ownerName, summary, createdAt: nowIso() })),
      ];
      tx.update(ref, {
        ...patch,
        syncedReportKeys,
        updatedAt: nowIso(),
        activity,
      });
    });
  }
  notify();
}

export async function listEvents(showroom: string, kind: string): Promise<TeamEvent[]> {
  if (fallbackMode) return [];
  const rows = await getDocs(collection(db(), "events"));
  const room = showroom === "lpl" || showroom === "lph" ? showroom : "";
  const filter = kind === "access" || kind === "edit" ? kind : "";
  return rows.docs
    .map((item) => ({
      id: item.id,
      kind: item.data().kind === "access" ? ("access" as const) : ("edit" as const),
      actorName: asText(item.data().actorName),
      showroom: asText(item.data().showroom),
      summary: asText(item.data().summary),
      createdAt: asText(item.data().createdAt),
    }))
    .filter((event) => (!room || event.showroom === room || event.showroom === "both" || event.showroom === "") && (!filter || event.kind === filter))
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt) || right.id.localeCompare(left.id))
    .slice(0, 200);
}

export async function touchPresence(input: {
  clientId: string;
  name: string;
  showroom: string;
  section: string;
  offline: boolean;
}): Promise<PresencePerson[]> {
  if (fallbackMode || !firebaseConfigured() || !getFirebaseAuth().currentUser) return [];
  const clientId = input.clientId;
  if (!/^[A-Za-z0-9_-]{8,80}$/.test(clientId)) return listPresence();
  if (input.offline) {
    await deleteDoc(doc(db(), "presence", clientId)).catch(() => undefined);
  } else {
    const name = input.name.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
    const showroom = input.showroom === "lpl" || input.showroom === "lph" ? input.showroom : "";
    const section = input.section === "overview" || input.section === "brief" || input.section === "calendar" || input.section === "reports" ? input.section : "";
    if (name && showroom && section) {
      await setDoc(doc(db(), "presence", clientId), { name, showroom, section, lastSeen: Date.now() });
    }
  }
  return listPresence();
}

async function listPresence(): Promise<PresencePerson[]> {
  const rows = await getDocs(collection(db(), "presence"));
  const cutoff = Date.now() - 45_000;
  const seen = new Set<string>();
  const people: PresencePerson[] = [];
  for (const item of rows.docs) {
    const lastSeen = Number(item.data().lastSeen ?? 0);
    if (lastSeen < cutoff) continue;
    const name = asText(item.data().name);
    const key = name.toLowerCase();
    if (!name || seen.has(key)) continue;
    seen.add(key);
    people.push({ name, showroom: asText(item.data().showroom), section: asText(item.data().section) });
  }
  people.sort((left, right) => left.name.localeCompare(right.name));
  return people;
}

export async function recordSignIn(actor: string): Promise<void> {
  await recordEvent({ kind: "access", actor, showroom: "", summary: "Signed in" });
}

export function watchLiveChanges(onChange: () => void): () => void {
  if (fallbackMode || !firebaseConfigured() || !getFirebaseAuth().currentUser) return () => undefined;
  let primed = 0;
  const ping = () => {
    primed += 1;
    if (primed <= 4) return;
    onChange();
  };
  const stops = [
    onSnapshot(doc(db(), "meta", "clock"), ping),
    onSnapshot(collection(db(), "posts"), ping),
    onSnapshot(collection(db(), "briefs"), ping),
    onSnapshot(collection(db(), "performance"), ping),
  ];
  return () => {
    for (const stop of stops) stop();
  };
}
