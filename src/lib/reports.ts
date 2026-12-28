import { BRANDS, isIsoDate, type BrandId } from "./model";

export const REPORT_ADMIN_EMAIL = "limperialhome.mkt2@gmail.com";
export const ADS_REPORT_EMAIL = "limperialhome.mkt4@gmail.com";

export const CANONICAL_TEAM: { email: string; name: string; greeting: string }[] = [
  { email: "limperialhome.mkt2@gmail.com", name: "So Pheak", greeting: "Sopheak" },
  { email: "limperialhome.mkt5@gmail.com", name: "Heng Mengheang", greeting: "Mengheang" },
  { email: "sale8.limperialhome@gmail.com", name: "Va Sreynich", greeting: "Sreynich" },
  { email: "limperialhome.mkt3@gmail.com", name: "Ann Pisey", greeting: "Pisey" },
  { email: "limperialhome.mkt4@gmail.com", name: "Vong Vakhim", greeting: "Vakhim" },
];

export const ADS_QUICK_TASKS = [
  "Publish posts",
  "Launch / boost campaign",
  "Upload daily story (LPH & LPL)",
  "Monitor & optimize active ads",
  "Review Meta ads performance",
] as const;

export const AD_OBJECTIVES = ["Message", "Engagement", "Awareness", "Traffic", "Leads"] as const;
export const AD_PLATFORMS = ["Facebook", "Instagram", "TikTok", "Telegram"] as const;
export const AD_FORMATS = ["Video", "Poster", "Carousel", "Album", "Reel"] as const;
export const AD_STATUSES = ["running", "paused", "ended"] as const;
export type AdStatus = (typeof AD_STATUSES)[number];

export type ActiveAd = {
  id: string;
  title: string;
  showroom: BrandId;
  objective: string;
  platform: string;
  format: string;
  startDate: string;
  status: AdStatus;
  calendarPostId?: string;
};

export const EVENING_STATUSES = ["Done", "In progress", "Pending review", "Blocked"] as const;
export type EveningStatus = (typeof EVENING_STATUSES)[number];

export type ReportShowroom = BrandId | "other";

export type ReportTask = {
  id: string;
  kind: "calendar" | "other";
  calendarPostId: string;
  showroom: ReportShowroom;
  postDate: string;
  format: string;
  title: string;
  note: string;
  status: EveningStatus | "";
  resultNote: string;
};

export type DailyReport = {
  ownerEmail: string;
  ownerName: string;
  date: string;
  morningTasks: ReportTask[];
  morningSubmittedAt: string;
  eveningTasks: ReportTask[];
  eveningSubmittedAt: string;
  updatedAt: string;
  activeAds?: ActiveAd[];
};

export type ReportMember = {
  email: string;
  name: string;
};

export type CalendarPick = {
  id: string;
  showroom: BrandId;
  postDate: string;
  format: string;
  title: string;
  boost: boolean;
  boostObjective: string;
};

const MORNING_LINES = [
  "A clear plan this morning makes the rest of the day lighter.",
  "Start with the work that matters most, then keep a steady pace.",
  "One focused morning is enough to move both showrooms forward.",
  "Write the plan simply. The day will thank you later.",
  "Small, finished pieces beat a crowded list.",
  "Bring yesterday's unfinished work into today's plan with care.",
  "The calendar is ready. Choose the posts that need you today.",
  "A calm start is still a strong start.",
  "Name the work, then give it your full attention.",
  "Today is a good day to finish what the team is waiting on.",
  "Keep the plan honest and the notes short.",
  "Your morning plan is a gift to your evening self.",
  "Show up for the work in front of you, one task at a time.",
  "Make today easy to hand over: clear tasks, clear notes.",
  "Begin with the post that unlocks the rest of the day.",
  "A warm morning, a clear list, and enough time to do it well.",
];

const EVENING_LINES = [
  "Look back kindly. Note what moved, and leave the rest for tomorrow.",
  "A short evening wrap-up keeps the team in step.",
  "Mark what is done, and be honest about what is still open.",
  "Today's results are enough. Rest, then begin again tomorrow.",
  "Close the day with a clear picture of the work.",
  "Even a partial day is worth writing down.",
  "Thank you for the care you put into today's posts.",
  "Capture the result while it is still fresh.",
  "If something is blocked, say so plainly. That is useful too.",
  "The evening report is how the team sees the day together.",
  "Finish with the facts: what is done, what is waiting, what needs review.",
  "A quiet wrap-up is a strong end to a busy day.",
  "Leave tomorrow a cleaner starting point than you found this morning.",
  "Write the evening notes as if a teammate will read them first thing.",
  "Good work today. Record it, then let the day go.",
  "The day can end here. Your report will keep the thread.",
];

export function normalizeEmail(email: string | null | undefined): string {
  return (email ?? "").trim().toLowerCase();
}

export function isReportAdmin(email: string | null | undefined): boolean {
  return normalizeEmail(email) === REPORT_ADMIN_EMAIL;
}

export function isAdsReporter(email: string | null | undefined): boolean {
  return normalizeEmail(email) === ADS_REPORT_EMAIL;
}

export function canonicalName(email: string | null | undefined, fallback = ""): string {
  const key = normalizeEmail(email);
  return CANONICAL_TEAM.find((member) => member.email === key)?.name || fallback.trim();
}

export function greetingName(email: string | null | undefined, fallback = ""): string {
  const known = CANONICAL_TEAM.find((member) => member.email === normalizeEmail(email));
  if (known) return known.greeting;
  const parts = fallback.trim().split(/\s+/).filter(Boolean);
  return parts.at(-1) || fallback.trim();
}

export function titledTasks(tasks: ReportTask[]): ReportTask[] {
  return tasks.filter((task) => task.title.trim());
}

export function morningIsSubmitted(report: DailyReport | undefined): boolean {
  return Boolean(report?.morningSubmittedAt) && titledTasks(report?.morningTasks ?? []).length > 0;
}

export function eveningIsSubmitted(report: DailyReport | undefined): boolean {
  return Boolean(report?.eveningSubmittedAt) && titledTasks(report?.eveningTasks ?? []).length > 0;
}

export function reportDocId(date: string, email: string): string {
  return `${date}__${normalizeEmail(email)}`;
}

export function showroomLabel(showroom: ReportShowroom): string {
  if (showroom === "lpl" || showroom === "lph") return BRANDS[showroom].name;
  return "Other";
}

export function greetingFor(name: string, now = new Date()): { heading: string; subtitle: string } {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Phnom_Penh" }).format(now),
  );
  const part = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
  const heading = name ? `Good ${part}, ${name}` : `Good ${part}`;
  const iso = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Phnom_Penh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  const dayNumber = Math.floor(Date.parse(`${iso}T00:00:00Z`) / 86400000);
  const lines = hour >= 17 ? EVENING_LINES : MORNING_LINES;
  return { heading, subtitle: lines[Math.abs(dayNumber) % lines.length] ?? lines[0] };
}

export function dateNavLabel(date: string, today: string): string {
  if (date === today) return "Today";
  if (date === shiftIsoDate(today, -1)) return "Yesterday";
  if (date === shiftIsoDate(today, 1)) return "Tomorrow";
  const [year, month, day] = date.split("-").map(Number);
  const value = new Date(Date.UTC(year, month - 1, day));
  const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "UTC" }).format(value);
  const monthLabel = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" }).format(value);
  const sameYear = date.slice(0, 4) === today.slice(0, 4);
  return sameYear ? `${weekday}, ${day} ${monthLabel}` : `${weekday}, ${day} ${monthLabel} ${year}`;
}

export function reportDateParts(iso: string): { day: string; month: string; weekday: string; year: string } {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return {
    day: String(day).padStart(2, "0"),
    month: new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" }).format(date).toUpperCase(),
    weekday: new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: "UTC" }).format(date),
    year: String(year),
  };
}

export function hasKhmer(text: string): boolean {
  return /[\u1780-\u17FF]/.test(text);
}

export function shiftIsoDate(iso: string, days: number): string {
  if (!isIsoDate(iso)) return iso;
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function emptyReport(ownerEmail: string, ownerName: string, date: string): DailyReport {
  const email = normalizeEmail(ownerEmail);
  return {
    ownerEmail: email,
    ownerName: canonicalName(email, ownerName),
    date,
    morningTasks: [],
    morningSubmittedAt: "",
    eveningTasks: [],
    eveningSubmittedAt: "",
    updatedAt: "",
    ...(isAdsReporter(email) ? { activeAds: [] } : {}),
  };
}

export function newAdId(): string {
  return `ad-${crypto.randomUUID()}`;
}

export function adFormatFromPost(format: string): string {
  const value = format.toLowerCase();
  if (value.includes("reel")) return "Reel";
  if (value.includes("carousel")) return "Carousel";
  if (value.includes("album")) return "Album";
  if (value.includes("poster") || value.includes("story")) return "Poster";
  if (value.includes("video")) return "Video";
  return "Video";
}

export function adObjectiveFromPost(objective: string): string {
  const value = objective.trim();
  return (AD_OBJECTIVES as readonly string[]).includes(value) ? value : "Message";
}

export function runningDayCount(startDate: string, reportDate: string): number {
  if (!isIsoDate(startDate) || !isIsoDate(reportDate) || reportDate < startDate) return 0;
  const start = Date.parse(`${startDate}T00:00:00Z`);
  const end = Date.parse(`${reportDate}T00:00:00Z`);
  return Math.floor((end - start) / 86400000) + 1;
}

export function startedDayLabel(iso: string): string {
  if (!isIsoDate(iso)) return "";
  const [year, month, day] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function carriedOverLabel(fromDate: string, reportDate: string): string {
  if (!fromDate) return "";
  if (fromDate === shiftIsoDate(reportDate, -1)) return "Carried over from yesterday";
  return `Carried over from ${startedDayLabel(fromDate)}`;
}

export function carryRunningAds(previous: DailyReport | undefined): ActiveAd[] {
  return (previous?.activeAds ?? [])
    .filter((ad) => ad.status === "running" && ad.title.trim())
    .map((ad) => ({ ...ad }));
}

export function upsertActiveAd(ads: ActiveAd[], next: ActiveAd): ActiveAd[] {
  const duplicate = ads.some((ad) =>
    next.calendarPostId ? ad.calendarPostId === next.calendarPostId : ad.title === next.title && ad.showroom === next.showroom && ad.status === "running",
  );
  return duplicate ? ads : [...ads, next];
}

export function activeAdFromPick(pick: CalendarPick, reportDate: string): ActiveAd {
  return {
    id: newAdId(),
    title: pick.title,
    showroom: pick.showroom,
    objective: adObjectiveFromPost(pick.boostObjective),
    platform: "Facebook",
    format: adFormatFromPost(pick.format),
    startDate: reportDate,
    status: "running",
    calendarPostId: pick.id,
  };
}

export function newTaskId(): string {
  return `task-${crypto.randomUUID()}`;
}

export function calendarDayCount(reports: DailyReport[], calendarPostId: string, date: string): number {
  if (!calendarPostId) return 0;
  const days = new Set<string>();
  for (const report of reports) {
    if (report.date > date) continue;
    const tasks = [...report.morningTasks, ...report.eveningTasks];
    if (tasks.some((task) => task.calendarPostId === calendarPostId)) days.add(report.date);
  }
  return days.size;
}

export function doneCount(tasks: ReportTask[]): number {
  return tasks.filter((task) => task.status === "Done").length;
}

export function phnomPenhStamp(iso: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Phnom_Penh",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
  return `${value("day")} ${value("month")} ${value("year")}, ${value("hour")}:${value("minute")} ${value("dayPeriod").toUpperCase()}`;
}

export function eveningSummary(tasks: ReportTask[]): string {
  const counts = { Done: 0, "In progress": 0, "Pending review": 0, Blocked: 0 };
  for (const task of tasks) {
    if (task.status && task.status in counts) counts[task.status] += 1;
  }
  return EVENING_STATUSES.filter((status) => counts[status] > 0)
    .map((status) => `${counts[status]} ${status}`)
    .join(" · ");
}

export function taskFromPick(pick: CalendarPick): ReportTask {
  return {
    id: newTaskId(),
    kind: "calendar",
    calendarPostId: pick.id,
    showroom: pick.showroom,
    postDate: pick.postDate,
    format: pick.format,
    title: pick.title,
    note: "",
    status: "",
    resultNote: "",
  };
}

export function cloneTasksForEvening(tasks: ReportTask[]): ReportTask[] {
  return tasks.map((task) => ({
    ...task,
    id: newTaskId(),
    status: task.status || "In progress",
    resultNote: task.resultNote || "",
  }));
}
