export const BRANDS = {
  lpl: {
    id: "lpl" as const,
    name: "L'Imperial Luxury",
    shortName: "LPL",
    tab: "L'Imperial",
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

export function formatPrice(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || trimmed === "—" || trimmed === "-") return "";
  const amount = Number(trimmed);
  if (!Number.isFinite(amount)) return trimmed;
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(amount);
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
  ownerName: string;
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
  search: string;
};

export const EMPTY_FILTERS: Filters = {
  platforms: [],
  format: "",
  pillar: "",
  theme: "",
  status: "",
  search: "",
};

export function postMatches(post: Post, filters: Filters): boolean {
  if (filters.platforms.length > 0 && !filters.platforms.some((platform) => post.platforms.includes(platform as Platform))) {
    return false;
  }
  if (filters.format && formatGroup(post.format) !== filters.format) return false;
  if (filters.pillar && post.pillar !== filters.pillar) return false;
  if (filters.theme && post.theme !== filters.theme) return false;
  if (filters.status && post.status !== filters.status) return false;
  const query = filters.search.trim().toLowerCase();
  if (query && !post.productName.toLowerCase().includes(query)) return false;
  return true;
}

export function filtersActive(filters: Filters): boolean {
  return (
    filters.platforms.length > 0 ||
    Boolean(filters.format || filters.pillar || filters.theme || filters.status || filters.search.trim())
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
    ownerName: post.ownerName,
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
    ownerName: "",
  };
}

export function captionBundle(khmer: string, hashtags: string): string {
  return [khmer.trim(), hashtags.trim()].filter(Boolean).join("\n\n");
}
