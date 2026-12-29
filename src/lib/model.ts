export const BRANDS = {
  lpl: {
    id: "lpl" as const,
    name: "Limperial Luxury",
    shortName: "LPL",
    tab: "Limperial Luxury",
  },
  lph: {
    id: "lph" as const,
    name: "LP Home",
    shortName: "LPH",
    tab: "LP Home",
  },
};

export type BrandId = keyof typeof BRANDS;

export const STATUSES = ["Planned", "Designing / Editing", "Approved", "Posted"] as const;
export type Status = (typeof STATUSES)[number];

const LEGACY_STATUSES: Record<string, Status> = {
  "draft for review": "Planned",
  planned: "Planned",
  designing: "Designing / Editing",
  "designing / editing": "Designing / Editing",
  "ready for review": "Designing / Editing",
  approved: "Approved",
  posted: "Posted",
};

export const PLATFORMS = ["Facebook", "Instagram", "TikTok", "Telegram"] as const;
export type Platform = (typeof PLATFORMS)[number];

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function isBrand(value: unknown): value is BrandId {
  return value === "lpl" || value === "lph";
}

export function isStatus(value: string): value is Status {
  return (STATUSES as readonly string[]).includes(value);
}

export function normalizeStatus(value: unknown): Status {
  const raw = typeof value === "string" ? value.trim() : "";
  if (isStatus(raw)) return raw;
  return LEGACY_STATUSES[raw.toLowerCase()] ?? "Planned";
}

export function monthTitle(year: number, month: number): string {
  return `${MONTHS[month - 1]} ${year}`;
}

export function isIsoDate(iso: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12) return false;
  const utc = new Date(Date.UTC(year, month - 1, day));
  return utc.getUTCFullYear() === year && utc.getUTCMonth() === month - 1 && utc.getUTCDate() === day;
}

export function monthKey(brand: BrandId, isoDate: string): { id: string; year: number; month: number; title: string } | null {
  if (!isIsoDate(isoDate)) return null;
  const year = Number(isoDate.slice(0, 4));
  const month = Number(isoDate.slice(5, 7));
  return {
    id: `${brand}-${isoDate.slice(0, 7)}`,
    year,
    month,
    title: monthTitle(year, month),
  };
}

export function parsePlatforms(raw: string): Platform[] {
  const lower = raw.toLowerCase();
  return PLATFORMS.filter((name) => lower.includes(name.toLowerCase()));
}

export function formatGroup(format: string): string {
  const value = format.toLowerCase();
  if (value.includes("carousel")) return "Carousel";
  if (value.includes("reel") || value.includes("tiktok")) return "Reel / TikTok";
  if (value.includes("telegram")) return "Telegram drop";
  if (value.includes("single")) return "Single image";
  if (value.includes("poster") || value.includes("album")) return "Poster";
  return format.trim() || "Other";
}

export function isVideoFormat(format: string): boolean {
  const value = format.toLowerCase();
  return value.includes("reel") || value.includes("tiktok") || value.includes("video");
}

export const ROLE_SLOTS = [
  { id: "content", label: "Caption", optional: false, videoOnly: false },
  { id: "shoot", label: "Shoot", optional: false, videoOnly: false },
  { id: "edit", label: "Design / Edit", optional: false, videoOnly: false },
  { id: "talent", label: "Talent", optional: true, videoOnly: true },
  { id: "boost", label: "Boost", optional: true, videoOnly: false },
] as const;

export type RoleSlot = (typeof ROLE_SLOTS)[number]["id"];
export type RoleAssignments = Record<RoleSlot, string> & { product: string };

export const ROLE_CHOICES: Record<RoleSlot, readonly string[] | null> = {
  content: ["Vakhim", "Sopheak"],
  shoot: ["Mengheang", "Sreynich", "Devit"],
  edit: null,
  talent: null,
  boost: ["Vakhim"],
};

export const ROLE_EXCLUDES: Partial<Record<RoleSlot, readonly string[]>> = {
  edit: ["Vakhim", "Sales team"],
};

export type RoleChecklist = Partial<Record<RoleSlot, boolean>>;

export type TeamMember = { id: string; name: string };

export const CATALOG_KINDS = ["format", "pillar", "theme"] as const;
export type CatalogKind = (typeof CATALOG_KINDS)[number];
export type CatalogTerm = { id: string; kind: CatalogKind; label: string };
export type CatalogLists = { formats: CatalogTerm[]; pillars: CatalogTerm[]; themes: CatalogTerm[] };

export function emptyLists(): CatalogLists {
  return { formats: [], pillars: [], themes: [] };
}

export function isCatalogKind(value: unknown): value is CatalogKind {
  return value === "format" || value === "pillar" || value === "theme";
}

const SEEDED_MEMBERS = [
  { id: "tm-sreynich", name: "Sreynich" },
  { id: "tm-mengheang", name: "Mengheang" },
  { id: "tm-pisey", name: "Pisey" },
  { id: "tm-sales", name: "Sales team" },
];

export function blankRoles(): RoleAssignments {
  return { content: "", shoot: "", edit: "", product: "", talent: "", boost: "" };
}

export function blankChecklist(): RoleChecklist {
  return {};
}

export function memberByName(members: TeamMember[], name: string): TeamMember | undefined {
  return members.find((member) => member.name.toLowerCase() === name.toLowerCase());
}

function nameAllowed(slot: RoleSlot, name: string): boolean {
  const excluded = ROLE_EXCLUDES[slot];
  if (excluded?.some((item) => item.toLowerCase() === name.toLowerCase())) return false;
  const allowed = ROLE_CHOICES[slot];
  if (!allowed) return true;
  return allowed.some((item) => item.toLowerCase() === name.toLowerCase());
}

export function roleChoices(slot: RoleSlot, members: TeamMember[], currentId = ""): TeamMember[] {
  const choices = members.filter((member) => nameAllowed(slot, member.name));
  if (currentId && !choices.some((member) => member.id === currentId)) {
    const current = members.find((member) => member.id === currentId);
    choices.push(current ?? { id: currentId, name: "Former assignee" });
  }
  return choices;
}

export function isLegacyAssignee(slot: RoleSlot, members: TeamMember[], currentId: string): boolean {
  if (!currentId) return false;
  const current = members.find((member) => member.id === currentId);
  if (!current) return true;
  return !nameAllowed(slot, current.name);
}

function resolveMember(members: TeamMember[], id: string, name: string): string {
  if (members.some((member) => member.id === id)) return id;
  return members.find((member) => member.name.toLowerCase() === name.toLowerCase())?.id ?? "";
}

export function defaultRoles(format: string, members: TeamMember[]): RoleAssignments {
  const video = isVideoFormat(format);
  return {
    content: resolveMember(members, "tm-vakhim", "Vakhim"),
    shoot: resolveMember(members, SEEDED_MEMBERS[1].id, SEEDED_MEMBERS[1].name),
    edit: resolveMember(members, SEEDED_MEMBERS[2].id, SEEDED_MEMBERS[2].name),
    product: "",
    talent: video ? resolveMember(members, SEEDED_MEMBERS[3].id, SEEDED_MEMBERS[3].name) : "",
    boost: "",
  };
}

export function visibleSlots(format: string): RoleSlot[] {
  return ROLE_SLOTS.filter((slot) => !slot.videoOnly || isVideoFormat(format)).map((slot) => slot.id);
}

export function assignedMemberIds(roles: RoleAssignments, format: string, boostMemberId = ""): string[] {
  const ids: string[] = [];
  for (const slot of visibleSlots(format)) {
    const id = roles[slot];
    if (id && !ids.includes(id)) ids.push(id);
  }
  if (boostMemberId && !ids.includes(boostMemberId)) ids.push(boostMemberId);
  return ids;
}

export function productCount(name: string): number {
  return productLines(name).length;
}

export function isMultiProduct(post: { productName: string }): boolean {
  return productCount(post.productName) >= 2;
}

export const BOOST_OBJECTIVES = ["Messaging conversations", "Video views"] as const;

export function recommendedPostTime(brief: string): string {
  const match = /Recommended post time:\s*(.+)$/m.exec(brief.trim()) ?? /Recommended post time:\s*(.+)$/.exec(brief.trim());
  return match?.[1]?.replace(/\.$/, "").trim() ?? "";
}

export function displayPostTime(post: { postTime?: string; designDirection: string }): string {
  const own = (post.postTime ?? "").trim();
  if (own) return own;
  return recommendedPostTime(post.designDirection);
}

export function shortPostTime(post: { postTime?: string; designDirection: string }): string {
  const value = displayPostTime(post);
  const match = /(\d{1,2}(?::\d{2})?\s*(?:AM|PM))/i.exec(value);
  return match?.[1]?.replace(/\s+/g, " ").toUpperCase().replace("AM", "AM").replace("PM", "PM") ?? value;
}

export function calendarDate(iso: string): string {
  if (!isIsoDate(iso)) return iso;
  const [year, month, day] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function memberInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length > 1) return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  return parts[0].slice(0, 2).toUpperCase();
}

export function initialsByMember(members: TeamMember[]): Map<string, string> {
  const used = new Set<string>();
  const marks = new Map<string, string>();
  for (const member of members) {
    const base = memberInitials(member.name) || "?";
    const source = member.name.replace(/\s+/g, "");
    let mark = base;
    let length = base.length;
    while (used.has(mark)) {
      length += 1;
      mark = (source.slice(0, length) || `${base}${length}`).toUpperCase();
    }
    used.add(mark);
    marks.set(member.id, mark);
  }
  return marks;
}

export function cleanName(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const name = raw.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim();
  if (name.length < 1 || name.length > 60) return null;
  return name;
}

export function clip(raw: unknown, max: number): string {
  if (typeof raw !== "string") return "";
  return raw.replace(/\u0000/g, "").slice(0, max);
}

export const PHOTO_MAX_BYTES = 5 * 1024 * 1024;

function hiddenSentence(sentence: string): boolean {
  return /\b(prices?|costing|cogs|markup|wholesale|margin)\b/i.test(sentence)
    || /\b(sales price|promo price|product code|showroom location)\b/i.test(sentence)
    || /\b(days in stock|in stock days|stock age|stock qty|stock quantity|qty)\b/i.test(sentence)
    || /\b(aging|stock)\b/i.test(sentence)
    || /aged\s+(promo\s+)?stock/i.test(sentence)
    || /\b[A-Z]{2,}[-/A-Z0-9]*\d{2,}\b/.test(sentence);
}

export function visibleNote(text: string): string {
  if (/cost|margin/i.test(text)) return "";
  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence && !hiddenSentence(sentence))
    .join(" ")
    .trim();
}

export function postBadge(post: { productName: string; boost: boolean; boostObjective: string }): { label: string; objective: string } {
  const count = productLines(post.productName).length;
  const multi = count >= 2;
  const label = multi && post.boost ? `${count} products · Boost` : multi ? `${count} products` : post.boost ? "Boost" : "";
  const objective = post.boost && post.boostObjective && post.boostObjective !== "None (organic)" ? post.boostObjective : "";
  return { label, objective };
}

export function workloadLine(brand: BrandId): string {
  if (brand === "lpl") {
    return "Team workload: Mengheang 8 pro Reels & stills photography for Pisey's posters · Pisey 5 carousels & posters, plus Reel covers · Vakhim 8 multi-product boosts & captions (with Sopheak)";
  }
  return "Team workload: Sreynich 7 phone Reels · Mengheang stills photography for Pisey's posters · Pisey 6 posters and poster albums, plus the 12 Jan Reel cover · Vakhim posting and 8 multi-product boosts · Sales team optional presenter";
}

export function productLines(name: string): string[] {
  return name
    .split(/\n+/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("—"));
}

export function weekdayLabels(): string[] {
  return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
}

export function monthCells(year: number, month: number): { iso: string; inMonth: boolean }[] {
  const first = new Date(Date.UTC(year, month - 1, 1));
  const offset = (first.getUTCDay() + 6) % 7;
  const start = new Date(first);
  start.setUTCDate(1 - offset);
  const cells: { iso: string; inMonth: boolean }[] = [];
  for (let i = 0; i < 42; i += 1) {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + i);
    const iso = date.toISOString().slice(0, 10);
    cells.push({ iso, inMonth: date.getUTCMonth() === month - 1 });
  }
  while (cells.length > 28 && cells.slice(-7).every((cell) => !cell.inMonth)) cells.splice(-7, 7);
  return cells;
}

export function longDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function shortDay(iso: string): string {
  return String(Number(iso.slice(8, 10)));
}

export type Comment = {
  id: string;
  authorName: string;
  body: string;
  createdAt: string;
};

export type ActivityItem = {
  id: string;
  actorName: string;
  summary: string;
  createdAt: string;
};

export type Product = {
  id: string;
  role: string;
  usedOn: string;
  code: string;
  name: string;
  className: string;
  maker: string;
  sizeLabel: string;
  salesPrice: string;
  promotion: string;
  promoPrice: string;
  stockQty: string;
  agingDays: string;
  location: string;
  imageUrl: string;
  notes: string;
};

export type PostInput = {
  postDate: string;
  title: string;
  theme: string;
  pillar: string;
  platforms: Platform[];
  format: string;
  productName: string;
  imageLinks: string;
  designDirection: string;
  toneNote: string;
  captionKhmer: string;
  captionEnglish: string;
  hashtags: string;
  status: Status;
  boost: boolean;
  boostObjective: string;
  roles: RoleAssignments;
  postTime: string;
};

export type Post = PostInput & {
  id: string;
  brandId: BrandId;
  monthId: string;
  updatedBy: string;
  updatedAt: string;
  photoUpdatedAt: string;
  uploadedPhotoIds: string[];
  photoOrder: string[];
  checklist: RoleChecklist;
  syncedReportKeys: string[];
  comments: Comment[];
  activity: ActivityItem[];
};

export type ThemeWeek = {
  id: string;
  label: string;
  summary: string;
  message: string;
  offer: string;
  products: string[];
  startDate: string;
  endDate: string;
};
export type MonthNote = { id: string; body: string };
export type MonthStrategy = {
  headline: string;
  working: string[];
  dropped: string[];
  boostRule: string;
  boostPlan: string;
  tone: string;
  focus: string[];
  keyNumbers: { label: string; value: string }[];
};
export type MonthSummary = { id: string; title: string; year: number; month: number; postCount: number };

export type CalendarPayload = {
  brand: (typeof BRANDS)[BrandId];
  team: TeamMember[];
  lists: CatalogLists;
  months: MonthSummary[];
  month: null | {
    id: string;
    title: string;
    year: number;
    month: number;
    themes: ThemeWeek[];
    notes: MonthNote[];
    strategy: MonthStrategy | null;
    posts: Post[];
    products: Product[];
  };
};

export type Filters = {
  platforms: string[];
  format: string;
  pillar: string;
  theme: string;
  status: string;
  person: string;
  search: string;
};

export const EMPTY_FILTERS: Filters = {
  platforms: [],
  format: "",
  pillar: "",
  theme: "",
  status: "",
  person: "",
  search: "",
};

export function postMatches(post: Post, filters: Filters): boolean {
  if (filters.platforms.length > 0 && !filters.platforms.some((platform) => post.platforms.includes(platform as Platform))) {
    return false;
  }
  if (filters.format && post.format !== filters.format) return false;
  if (filters.pillar && post.pillar !== filters.pillar) return false;
  if (filters.theme && post.theme !== filters.theme) return false;
  if (filters.status && post.status !== filters.status) return false;
  if (filters.person && !assignedMemberIds(post.roles, post.format).includes(filters.person)) {
    return false;
  }
  const query = filters.search.trim().toLowerCase();
  if (query) {
    const haystack = [post.title, post.productName, post.theme, post.pillar, post.format].join("\n").toLowerCase();
    if (!haystack.includes(query)) return false;
  }
  return true;
}

export type PulsePost = {
  id: string;
  postDate: string;
  status: Status;
  platforms: Platform[];
  title: string;
  theme: string;
  productName: string;
  pillar: string;
  format: string;
};

export type ShowroomMetrics = {
  inPipeline: number;
  dueThisWeek: number;
  dueThisMonth: number;
  posted: number;
};

export function phnomPenhDate(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Phnom_Penh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function periodBounds(now = new Date()): {
  today: string;
  weekStart: string;
  weekEnd: string;
  monthStart: string;
  monthEnd: string;
} {
  const today = phnomPenhDate(now);
  const [year, month, day] = today.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  const weekday = (utc.getUTCDay() + 6) % 7;
  const start = new Date(utc);
  start.setUTCDate(utc.getUTCDate() - weekday);
  const end = new Date(start);
  end.setUTCDate(start.getUTCDate() + 6);
  const iso = (date: Date) => date.toISOString().slice(0, 10);
  const monthEnd = new Date(Date.UTC(year, month, 0));
  return {
    today,
    weekStart: iso(start),
    weekEnd: iso(end),
    monthStart: `${today.slice(0, 7)}-01`,
    monthEnd: iso(monthEnd),
  };
}

export function metricsFor(posts: { postDate: string; status: string }[], now = new Date()): ShowroomMetrics {
  const bounds = periodBounds(now);
  const metrics: ShowroomMetrics = { inPipeline: 0, dueThisWeek: 0, dueThisMonth: 0, posted: 0 };
  for (const post of posts) {
    if (post.status === "Posted") {
      metrics.posted += 1;
      continue;
    }
    metrics.inPipeline += 1;
    if (post.postDate >= bounds.weekStart && post.postDate <= bounds.weekEnd) metrics.dueThisWeek += 1;
    if (post.postDate >= bounds.monthStart && post.postDate <= bounds.monthEnd) metrics.dueThisMonth += 1;
  }
  return metrics;
}

export function badgeDate(iso: string): string {
  if (!isIsoDate(iso)) return "";
  const [year, month, day] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(year, month - 1, day)),
  );
}

export const BRIEF_CATEGORIES = [
  { id: "competitors", label: "Competitors" },
  { id: "cambodia", label: "Cambodia market" },
  { id: "platforms", label: "Platforms" },
  { id: "trends", label: "Trends" },
] as const;

export type BriefCategory = (typeof BRIEF_CATEGORIES)[number]["id"];
export type BriefShowroom = "lpl" | "lph" | "both";

export type BriefItem = {
  id: string;
  category: BriefCategory;
  title: string;
  summary: string;
  takeaway: string;
  showroom: BriefShowroom;
  publishedOn: string;
  sourceUrl: string;
  sourceLabel: string;
};

export type BriefNote = {
  id: string;
  authorName: string;
  body: string;
  createdAt: string;
};

export type MorningBrief = {
  date: string;
  summary: string;
  items: BriefItem[];
  notes: BriefNote[];
};

export function isBriefCategory(value: unknown): value is BriefCategory {
  return BRIEF_CATEGORIES.some((item) => item.id === value);
}

export function briefShowroomLabel(value: BriefShowroom): string {
  if (value === "lpl") return "Limperial Luxury";
  if (value === "lph") return "LP Home";
  return "Both";
}

export function filtersActive(filters: Filters): boolean {
  return (
    filters.platforms.length > 0 ||
    Boolean(filters.format || filters.pillar || filters.theme || filters.status || filters.person || filters.search.trim())
  );
}

export function matchProducts(name: string, products: Product[]): Product[] {
  const lines = new Set(productLines(name).map((line) => line.toLowerCase()));
  if (lines.size === 0) return [];
  return products.filter((product) => lines.has(product.name.toLowerCase()));
}

export function toInput(post: Post): PostInput {
  return {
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
  };
}

export function emptyInput(postDate: string): PostInput {
  return {
    postDate,
    title: "",
    theme: "",
    pillar: "",
    platforms: [],
    format: "",
    productName: "",
    imageLinks: "",
    designDirection: "",
    toneNote: "",
    captionKhmer: "",
    captionEnglish: "",
    hashtags: "",
    status: "Planned",
    boost: false,
    boostObjective: "None (organic)",
    roles: blankRoles(),
    postTime: "",
  };
}

export function captionBundle(khmer: string, hashtags: string): string {
  return [khmer.trim(), hashtags.trim()].filter(Boolean).join("\n\n");
}

export function emptyTheme(partial: Partial<ThemeWeek> & { id: string; label: string }): ThemeWeek {
  return {
    id: partial.id,
    label: partial.label,
    summary: partial.summary ?? "",
    message: partial.message ?? "",
    offer: partial.offer ?? "",
    products: partial.products ?? [],
    startDate: partial.startDate ?? "",
    endDate: partial.endDate ?? "",
  };
}

export function campaignName(theme: { label: string }): string {
  const parts = theme.label.split(/\s*[·•]\s*/);
  return (parts.length > 1 ? parts.slice(1).join(" · ") : parts[0] || theme.label).trim();
}

export function campaignDuration(theme: ThemeWeek, year?: number): string {
  if (theme.startDate && theme.endDate) {
    const start = badgeDate(theme.startDate);
    const end = badgeDate(theme.endDate);
    const endYear = theme.endDate.slice(0, 4);
    if (theme.startDate === theme.endDate) return `${start} ${theme.startDate.slice(0, 4)}`;
    if (theme.startDate.slice(0, 4) === endYear) return `${start}–${end} ${endYear}`;
    return `${start} ${theme.startDate.slice(0, 4)}–${end} ${endYear}`;
  }
  const label = theme.label.split(/\s*[·•]\s*/)[0]?.trim() ?? "";
  return year && label ? `${label} ${year}` : label;
}

function themeTokens(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter((token) => token.length > 2 && !["jan", "feb", "the", "and", "for"].includes(token));
}

export function linkedPostsForCampaign(theme: ThemeWeek, posts: Post[], siblingThemes: ThemeWeek[] = []): Post[] {
  const name = campaignName(theme).toLowerCase();
  const claimed = new Set(
    siblingThemes
      .filter((item) => item.id !== theme.id)
      .map((item) => campaignName(item).toLowerCase())
      .filter(Boolean),
  );
  const pool = posts.filter((post) => {
    const postTheme = post.theme.trim().toLowerCase();
    if (postTheme === name) return true;
    if (!theme.startDate || !theme.endDate) return false;
    if (post.postDate < theme.startDate || post.postDate > theme.endDate) return false;
    if (!postTheme || postTheme === "remembrance" || claimed.has(postTheme)) return false;
    if (postTheme.includes(name)) return true;
    return name.includes("chinese new year") && /\bcny\b/.test(postTheme);
  });
  return pool.slice().sort((left, right) => left.postDate.localeCompare(right.postDate) || left.id.localeCompare(right.id));
}

export function campaignProducts(theme: ThemeWeek, posts: Post[]): string[] {
  if (theme.products.length > 0) return theme.products;
  const names: string[] = [];
  for (const post of linkedPostsForCampaign(theme, posts)) {
    for (const line of productLines(post.productName)) {
      if (!names.some((item) => item.toLowerCase() === line.toLowerCase())) names.push(line);
    }
  }
  return names;
}

export function checklistDoneCount(post: { format: string; roles: RoleAssignments; checklist: RoleChecklist; boost: boolean }): { done: number; total: number } {
  const slots = visibleSlots(post.format).filter((slot) => post.roles[slot] || (slot === "boost" && post.boost));
  const total = slots.length;
  const done = slots.filter((slot) => post.checklist[slot]).length;
  return { done, total };
}

export function parseTheme(raw: unknown, fallbackId = ""): ThemeWeek {
  const record = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const products = Array.isArray(record.products)
    ? record.products.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean)
    : [];
  return emptyTheme({
    id: typeof record.id === "string" && record.id ? record.id : fallbackId,
    label: typeof record.label === "string" ? record.label : "",
    summary: typeof record.summary === "string" ? record.summary : "",
    message: typeof record.message === "string" ? record.message : "",
    offer: typeof record.offer === "string" ? record.offer : "",
    products,
    startDate: typeof record.startDate === "string" ? record.startDate : "",
    endDate: typeof record.endDate === "string" ? record.endDate : "",
  });
}

export type WorkloadRow = {
  name: string;
  now: string;
  plan: string;
  ok: boolean;
};

function memberId(team: TeamMember[], name: string): string {
  return team.find((member) => member.name.toLowerCase() === name.toLowerCase())?.id ?? "";
}

export function januaryWorkload(brand: BrandId, posts: Post[], team: TeamMember[]): WorkloadRow[] {
  const mengheang = memberId(team, "Mengheang");
  const sreynich = memberId(team, "Sreynich");
  const pisey = memberId(team, "Pisey");
  const vakhim = memberId(team, "Vakhim");
  const videos = posts.filter((post) => isVideoFormat(post.format));
  const mengheangReels = videos.filter((post) => post.roles.shoot === mengheang);
  const sreynichReels = videos.filter((post) => post.roles.shoot === sreynich);
  const piseyPieces = posts.filter((post) => !isVideoFormat(post.format) && post.roles.edit === pisey);
  const reelCovers = videos.filter((post) => post.roles.edit === pisey);
  const stills = posts.filter((post) => !isVideoFormat(post.format) && post.roles.shoot === mengheang);
  const boosts = posts.filter((post) => post.boost && isMultiProduct(post) && post.roles.boost === vakhim);
  const captions = posts.filter((post) => post.roles.content === vakhim || post.roles.content === memberId(team, "Sopheak"));
  const sreynichCaptions = posts.filter((post) => post.roles.content === sreynich);
  if (brand === "lpl") {
    return [
      {
        name: "Mengheang",
        now: `${mengheangReels.length} pro Reels · stills photography for Pisey's posters (${stills.length} stills)`,
        plan: "",
        ok: mengheangReels.length === 8 && stills.length === 4,
      },
      {
        name: "Pisey",
        now: `${piseyPieces.length} carousels & posters · Reel covers on ${reelCovers.length}`,
        plan: "",
        ok: piseyPieces.length === 5 && reelCovers.length === 8,
      },
      {
        name: "Vakhim",
        now: `${boosts.length} multi-product boosts · captions (Sopheak or Vakhim)`,
        plan: "",
        ok: boosts.length === 8 && captions.length === posts.length && sreynichCaptions.length === 0,
      },
    ];
  }
  return [
    {
      name: "Sreynich",
      now: `${sreynichReels.length} phone Reels (no captions)`,
      plan: "",
      ok: sreynichReels.length === 7 && sreynichCaptions.length === 0,
    },
    {
      name: "Mengheang",
      now: `stills photography for Pisey's posters (${stills.length} stills)`,
      plan: "",
      ok: mengheangReels.length === 0 && stills.length === 4,
    },
    {
      name: "Pisey",
      now: `${piseyPieces.length} posters & poster albums · Reel cover on ${reelCovers.length}`,
      plan: "",
      ok: piseyPieces.length === 6 && reelCovers.length === 1,
    },
    {
      name: "Vakhim",
      now: `${boosts.length} multi-product boosts · captions (Sopheak or Vakhim)`,
      plan: "",
      ok: boosts.length === 8 && captions.length === posts.length && sreynichCaptions.length === 0,
    },
    {
      name: "Sales team",
      now: "Optional presenter on LP Home videos",
      plan: "",
      ok: true,
    },
  ];
}
