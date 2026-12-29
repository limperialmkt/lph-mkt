import { collection, doc, getDoc, getDocs, query, setDoc, where } from "firebase/firestore";
import { getFirebaseAuth, getFirebaseDb, firebaseConfigured } from "./firebase";
import { AppError } from "./errors";
import { buildJanuarySeed } from "./seed-data";
import { BRANDS, isBrand, type BrandId } from "./model";
import {
  CANONICAL_TEAM,
  canonicalName,
  emptyReport,
  carryRunningAds,
  isAdsReporter,
  isReportAdmin,
  normalizeEmail,
  reportDocId,
  type ActiveAd,
  type AdStatus,
  type CalendarPick,
  type DailyReport,
  type EveningStatus,
  type ReportMember,
  type ReportShowroom,
  type ReportTask,
} from "./reports";
import { ensureSeed, syncEveningReportToCalendar, usingFallback } from "./store";

function db() {
  return getFirebaseDb();
}

function requireUser() {
  if (!firebaseConfigured()) throw new AppError(503, "Firebase is not configured yet.");
  const user = getFirebaseAuth().currentUser;
  if (!user?.email) throw new AppError(401, "Locked");
  return { email: normalizeEmail(user.email), name: user.displayName || "" };
}

function asText(value: unknown): string {
  return value == null ? "" : String(value);
}

function asShowroom(value: unknown): ReportShowroom {
  return value === "lpl" || value === "lph" ? value : "other";
}

function asStatus(value: unknown): EveningStatus | "" {
  return value === "Done" || value === "In progress" || value === "Pending review" || value === "Blocked" ? value : "";
}

function mapTask(raw: unknown): ReportTask | null {
  if (!raw || typeof raw !== "object") return null;
  const task = raw as Record<string, unknown>;
  const title = asText(task.title).trim();
  if (!title) return null;
  return {
    id: asText(task.id) || `task-${crypto.randomUUID()}`,
    kind: task.kind === "calendar" ? "calendar" : "other",
    calendarPostId: asText(task.calendarPostId),
    showroom: asShowroom(task.showroom),
    postDate: asText(task.postDate).slice(0, 10),
    format: asText(task.format),
    title,
    note: asText(task.note),
    status: asStatus(task.status),
    resultNote: asText(task.resultNote),
  };
}

function asAdStatus(value: unknown): AdStatus {
  return value === "paused" || value === "ended" ? value : "running";
}

function mapAd(raw: unknown): ActiveAd | null {
  if (!raw || typeof raw !== "object") return null;
  const ad = raw as Record<string, unknown>;
  const title = asText(ad.title).trim();
  const showroom = ad.showroom === "lpl" || ad.showroom === "lph" ? ad.showroom : null;
  if (!title || !showroom) return null;
  const calendarPostId = asText(ad.calendarPostId);
  return {
    id: asText(ad.id) || `ad-${crypto.randomUUID()}`,
    title,
    showroom,
    objective: asText(ad.objective) || "Message",
    platform: asText(ad.platform) || "Facebook",
    format: asText(ad.format) || "Video",
    startDate: asText(ad.startDate).slice(0, 10),
    status: asAdStatus(ad.status),
    ...(calendarPostId ? { calendarPostId } : {}),
  };
}

function mapReport(raw: Record<string, unknown>, fallbackEmail: string, fallbackDate: string): DailyReport {
  const morning = Array.isArray(raw.morningTasks) ? raw.morningTasks.map(mapTask).filter((task): task is ReportTask => Boolean(task)) : [];
  const evening = Array.isArray(raw.eveningTasks) ? raw.eveningTasks.map(mapTask).filter((task): task is ReportTask => Boolean(task)) : [];
  const ownerEmail = normalizeEmail(asText(raw.ownerEmail) || fallbackEmail);
  const activeAds = Array.isArray(raw.activeAds) ? raw.activeAds.map(mapAd).filter((ad): ad is ActiveAd => Boolean(ad)) : [];
  return {
    ownerEmail,
    ownerName: canonicalName(ownerEmail, asText(raw.ownerName)),
    date: asText(raw.date).slice(0, 10) || fallbackDate,
    morningTasks: morning,
    morningSubmittedAt: asText(raw.morningSubmittedAt),
    eveningTasks: evening,
    eveningSubmittedAt: asText(raw.eveningSubmittedAt),
    updatedAt: asText(raw.updatedAt),
    ...(isAdsReporter(ownerEmail) || activeAds.length > 0 ? { activeAds } : {}),
  };
}

export async function saveMemberProfile(name: string): Promise<void> {
  if (!firebaseConfigured() || usingFallback()) return;
  const user = getFirebaseAuth().currentUser;
  if (!user?.email) return;
  const email = normalizeEmail(user.email);
  const clean = name.replace(/\s+/g, " ").trim().slice(0, 60);
  if (!clean) return;
  await setDoc(doc(db(), "members", email), { email, name: clean, updatedAt: new Date().toISOString() }, { merge: true });
}

export async function listReportMembers(): Promise<ReportMember[]> {
  const user = requireUser();
  if (!isReportAdmin(user.email) || usingFallback()) {
    return [{ email: user.email, name: user.name }];
  }
  const rows = await getDocs(collection(db(), "members"));
  const extras = rows.docs
    .map((item) => ({
      email: normalizeEmail(asText(item.data().email) || item.id),
      name: canonicalName(asText(item.data().email) || item.id, asText(item.data().name)),
    }))
    .filter((member) => member.email && member.name && !CANONICAL_TEAM.some((known) => known.email === member.email));
  return [...CANONICAL_TEAM, ...extras];
}

export async function loadOwnReports(): Promise<DailyReport[]> {
  const user = requireUser();
  await ensureSeed();
  if (usingFallback()) return [];
  const rows = await getDocs(query(collection(db(), "reports"), where("ownerEmail", "==", user.email)));
  return rows.docs
    .map((item) => mapReport(item.data() as Record<string, unknown>, user.email, item.id.slice(0, 10)))
    .sort((left, right) => right.date.localeCompare(left.date));
}

export async function loadReportsForDate(date: string): Promise<DailyReport[]> {
  const user = requireUser();
  await ensureSeed();
  if (usingFallback()) return [];
  if (!isReportAdmin(user.email)) {
    const own = await loadOwnReports();
    return own.filter((report) => report.date === date);
  }
  const rows = await getDocs(query(collection(db(), "reports"), where("date", "==", date)));
  return rows.docs.map((item) => mapReport(item.data() as Record<string, unknown>, "", date));
}

export async function loadReportsForOwner(email: string): Promise<DailyReport[]> {
  const user = requireUser();
  const owner = normalizeEmail(email);
  if (!isReportAdmin(user.email) && owner !== user.email) throw new AppError(403, "You can only open your own reports.");
  if (usingFallback()) return [];
  const rows = await getDocs(query(collection(db(), "reports"), where("ownerEmail", "==", owner)));
  return rows.docs
    .map((item) => mapReport(item.data() as Record<string, unknown>, owner, item.id.slice(0, 10)))
    .sort((left, right) => right.date.localeCompare(left.date));
}

export async function loadReport(date: string, email: string, name: string): Promise<{ report: DailyReport; carriedFrom: string }> {
  const user = requireUser();
  const owner = normalizeEmail(email);
  if (!isReportAdmin(user.email) && owner !== user.email) throw new AppError(403, "You can only open your own reports.");
  if (usingFallback()) return { report: emptyReport(owner, name, date), carriedFrom: "" };
  const row = await getDoc(doc(db(), "reports", reportDocId(date, owner)));
  if (row.exists()) return { report: mapReport(row.data() as Record<string, unknown>, owner, date), carriedFrom: "" };
  const empty = emptyReport(owner, name, date);
  if (!isAdsReporter(owner)) return { report: empty, carriedFrom: "" };
  const prior = (await loadReportsForOwner(owner)).filter((report) => report.date < date);
  const previous = prior[0];
  const carried = carryRunningAds(previous);
  return {
    report: { ...empty, activeAds: carried },
    carriedFrom: carried.length > 0 && previous ? previous.date : "",
  };
}

export async function saveReport(report: DailyReport): Promise<DailyReport> {
  const user = requireUser();
  if (normalizeEmail(report.ownerEmail) !== user.email) throw new AppError(403, "You can only save your own report.");
  if (usingFallback()) throw new AppError(503, "Live data is unavailable.");
  const next: DailyReport = {
    ...report,
    ownerEmail: user.email,
    ownerName: canonicalName(user.email, report.ownerName || user.name),
    updatedAt: new Date().toISOString(),
  };
  await setDoc(doc(db(), "reports", reportDocId(next.date, next.ownerEmail)), next);
  if (next.eveningSubmittedAt) {
    await syncEveningReportToCalendar(next).catch((error: unknown) => {
      console.warn("Evening report saved, but the calendar checklist could not be updated.", error);
    });
  }
  return next;
}

function pickTitle(title: string, productName: string, theme: string): string {
  return title.trim() || productName.split("\n").map((line) => line.trim()).find(Boolean) || theme.trim() || "Post";
}

export async function loadCalendarPicks(): Promise<CalendarPick[]> {
  await ensureSeed();
  if (usingFallback()) {
    return buildJanuarySeed().months.flatMap((month) =>
      month.posts.map((post) => ({
        id: post.id,
        showroom: post.brandId,
        postDate: post.postDate,
        format: post.format,
        title: pickTitle(post.title, post.productName, post.theme),
        boost: post.boost,
        boostObjective: post.boostObjective,
      })),
    );
  }
  const rows = await getDocs(collection(db(), "posts"));
  return rows.docs
    .map((item) => {
      const data = item.data();
      const brand = asText(data.brandId);
      if (!isBrand(brand)) return null;
      return {
        id: item.id,
        showroom: brand,
        postDate: asText(data.postDate).slice(0, 10),
        format: asText(data.format),
        title: pickTitle(asText(data.title), asText(data.productName), asText(data.theme)),
        boost: data.boost === true,
        boostObjective: asText(data.boostObjective),
      } satisfies CalendarPick;
    })
    .filter((item): item is CalendarPick => Boolean(item))
    .sort((left, right) => left.postDate.localeCompare(right.postDate) || left.title.localeCompare(right.title));
}

export function showroomName(brand: BrandId): string {
  return BRANDS[brand].name;
}
