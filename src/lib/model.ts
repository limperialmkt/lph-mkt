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

export const STATUSES = ["Planned", "Designing", "Ready for review", "Approved", "Posted"] as const;
export type Status = (typeof STATUSES)[number];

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
  return format.trim() || "Other";
}

export function isVideoFormat(format: string): boolean {
  const value = format.toLowerCase();
  return value.includes("reel") || value.includes("tiktok") || value.includes("video");
}

export const ROLE_SLOTS = [
  { id: "content", label: "Content", optional: false, videoOnly: false },
  { id: "shoot", label: "Shoot", optional: false, videoOnly: false },
  { id: "edit", label: "Edit/Design", optional: false, videoOnly: false },
  { id: "product", label: "Product input", optional: true, videoOnly: false },
  { id: "talent", label: "Talent/Presenter", optional: true, videoOnly: true },
] as const;

export type RoleSlot = (typeof ROLE_SLOTS)[number]["id"];
export type RoleAssignments = Record<RoleSlot, string>;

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
  return { content: "", shoot: "", edit: "", product: "", talent: "" };
}

function resolveMember(members: TeamMember[], id: string, name: string): string {
  if (members.some((member) => member.id === id)) return id;
  return members.find((member) => member.name.toLowerCase() === name.toLowerCase())?.id ?? "";
}

export function defaultRoles(format: string, members: TeamMember[]): RoleAssignments {
  const video = isVideoFormat(format);
  return {
    content: resolveMember(members, SEEDED_MEMBERS[0].id, SEEDED_MEMBERS[0].name),
    shoot: resolveMember(members, SEEDED_MEMBERS[1].id, SEEDED_MEMBERS[1].name),
    edit: video
      ? resolveMember(members, SEEDED_MEMBERS[1].id, SEEDED_MEMBERS[1].name)
      : resolveMember(members, SEEDED_MEMBERS[2].id, SEEDED_MEMBERS[2].name),
    product: "",
    talent: video ? resolveMember(members, SEEDED_MEMBERS[3].id, SEEDED_MEMBERS[3].name) : "",
  };
}

export function visibleSlots(format: string): RoleSlot[] {
  return ROLE_SLOTS.filter((slot) => !slot.videoOnly || isVideoFormat(format)).map((slot) => slot.id);
}

export function assignedMemberIds(roles: RoleAssignments, format: string): string[] {
  const ids: string[] = [];
  for (const slot of visibleSlots(format)) {
    const id = roles[slot];
    if (id && !ids.includes(id)) ids.push(id);
  }
  return ids;
}

export function memberInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length > 1) return parts.map((part) => part[0]).join("").slice(0, 3).toUpperCase();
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

export function visibleNote(text: string): string {
  if (/cost|margin/i.test(text)) return "";
  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence && !/\bprices?\b/i.test(sentence))
    .join(" ")
    .trim();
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
    weekday: "long",
    day: "numeric",
    month: "long",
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
  theme: string;
  pillar: string;
  platforms: Platform[];
  format: string;
  productName: string;
  imageLinks: string;
  designDirection: string;
  captionKhmer: string;
  captionEnglish: string;
  hashtags: string;
  status: Status;
  roles: RoleAssignments;
};

export type Post = PostInput & {
  id: string;
  brandId: BrandId;
  monthId: string;
  updatedBy: string;
  updatedAt: string;
  comments: Comment[];
  activity: ActivityItem[];
};

export type ThemeWeek = { id: string; label: string; summary: string };
export type MonthNote = { id: string; body: string };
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
  if (filters.person && !assignedMemberIds(post.roles, post.format).includes(filters.person)) return false;
  const query = filters.search.trim().toLowerCase();
  if (query && !post.productName.toLowerCase().includes(query)) return false;
  return true;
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
    theme: post.theme,
    pillar: post.pillar,
    platforms: post.platforms,
    format: post.format,
    productName: post.productName,
    imageLinks: post.imageLinks,
    designDirection: post.designDirection,
    captionKhmer: post.captionKhmer,
    captionEnglish: post.captionEnglish,
    hashtags: post.hashtags,
    status: post.status,
    roles: post.roles,
  };
}

export function emptyInput(postDate: string): PostInput {
  return {
    postDate,
    theme: "",
    pillar: "",
    platforms: [],
    format: "",
    productName: "",
    imageLinks: "",
    designDirection: "",
    captionKhmer: "",
    captionEnglish: "",
    hashtags: "",
    status: "Planned",
    roles: blankRoles(),
  };
}

export function captionBundle(khmer: string, hashtags: string): string {
  return [khmer.trim(), hashtags.trim()].filter(Boolean).join("\n\n");
}
