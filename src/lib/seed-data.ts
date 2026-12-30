import { JANUARY_ANALYSIS, JANUARY_POSTS, type JanuaryPost } from "./january-2027-plan";
import {
  BRANDS,
  isVideoFormat,
  visibleNote,
  normalizeStatus,
  recommendedPostTime,
  type BrandId,
  type CalendarPayload,
  type CatalogLists,
  type CatalogTerm,
  type MonthStrategy,
  type Post,
  type Product,
  type TeamMember,
  type ThemeWeek,
} from "./model";

export const CALENDAR_SEED_VERSION = "8";

type ShowroomAnalysis = {
  headline: string;
  keyNumbers: Record<string, string>;
  whatsWorking: string[];
  whatsNotWorking: string[];
  januaryStrategy: string[];
  boostPlan: string;
};

const PLATFORMS = ["Facebook", "Instagram", "TikTok", "Telegram"];
const MONTHS: Record<string, number> = {
  Jan: 1,
  Feb: 2,
  Mar: 3,
  Apr: 4,
  May: 5,
  Jun: 6,
  Jul: 7,
  Aug: 8,
  Sep: 9,
  Oct: 10,
  Nov: 11,
  Dec: 12,
};
const PEOPLE = {
  mengheang: "tm-mengheang",
  sreynich: "tm-sreynich",
  pisey: "tm-pisey",
  vakhim: "tm-vakhim",
  sales: "tm-sales",
  devit: "tm-devit",
  sopheak: "tm-sopheak",
};
const NUMBER_LABELS: Record<string, string> = {
  views: "Views",
  viewers: "Viewers",
  interactions: "Interactions",
  conversationsStarted: "Conversations",
  netFollows: "Net follows",
  facebookVisits: "Facebook visits",
  threeSecondViews: "3-second views",
};

export const SEEDED_TEAM: TeamMember[] = [
  { id: "tm-sopheak", name: "Sopheak" },
  { id: "tm-mengheang", name: "Mengheang" },
  { id: "tm-sreynich", name: "Sreynich" },
  { id: "tm-pisey", name: "Pisey" },
  { id: "tm-vakhim", name: "Vakhim" },
  { id: "tm-sales", name: "Sales team" },
  { id: "tm-devit", name: "Devit" },
];

const WEEKS: Record<BrandId, Omit<ThemeWeek, "id">[]> = {
  lpl: [
    {
      label: "1–31 Jan · January ceiling lights",
      summary: "Selected ceiling lights, shown in the January offer posts on 4, 14 and 20 Jan.",
      message: "A quieter January offer on selected ceiling lights, shown one light at a time.",
      offer: "Up to 50% off selected ceiling lights, January 2027.",
      products: [],
      startDate: "2027-01-01",
      endDate: "2027-01-31",
    },
    {
      label: "1 & 9 Jan · New Year, New Light",
      summary: "A New Year poster, then the Olivier salon. Celebrate the year with light, without a sale.",
      message: "",
      offer: "",
      products: [],
      startDate: "2027-01-01",
      endDate: "2027-01-09",
    },
    {
      label: "4–10 Jan · Timeless Classics",
      summary: "The 7 Jan remembrance poster and entrance stills for Pisey.",
      message: "",
      offer: "",
      products: [],
      startDate: "2027-01-04",
      endDate: "2027-01-10",
    },
    {
      label: "11–17 Jan · The Art of Detail",
      summary: "The Princess reception Reel, an evening ceiling-light Reel, and Lady T stills from the photo batch.",
      message: "",
      offer: "",
      products: [],
      startDate: "2027-01-11",
      endDate: "2027-01-17",
    },
    {
      label: "18–24 Jan · Pre-CNY Home Refresh",
      summary: "A dining Reel, a ceiling-light carousel, and the Roslinda Reel in warm gold light.",
      message: "",
      offer: "",
      products: [],
      startDate: "2027-01-18",
      endDate: "2027-01-24",
    },
    {
      label: "27–30 Jan · Prosperity and Hosting",
      summary: "Roslinda stills from the photo batch, then the hosting-room finale seven days before Chinese New Year.",
      message: "",
      offer: "",
      products: [],
      startDate: "2027-01-27",
      endDate: "2027-01-30",
    },
  ],
  lph: [
    {
      label: "Fri, 1 Jan · New Year",
      summary: "New Year event poster only.",
      message: "",
      offer: "",
      products: [],
      startDate: "2027-01-01",
      endDate: "2027-01-01",
    },
    {
      label: "4-15 Jan · New Year Sale",
      summary: "Sofa-set sale launch on Mon 4 Jan, sit test, guest-sofa Reel, Turkey or Malaysia comparison, mid-sale sofa Reel on Tue 12 Jan, last call on Thu 14 Jan, and a last-day Reel on Fri 15 Jan. Remembrance poster on Thu 7 Jan.",
      message: "Give homes a fresh start for the new year with selected Turkey and Malaysia sofa sets.",
      offer: "Up to 50% off selected sofa sets, 1-15 Jan.",
      products: [],
      startDate: "2027-01-04",
      endDate: "2027-01-15",
    },
    {
      label: "16 Jan-5 Feb · Chinese New Year",
      summary: "Dining-table launch on Sat 16 Jan, Gloria styling Reel on Tue 19 Jan, Luna album on Thu 21 Jan, Twin gathering carousel on Thu 28 Jan, and the reunion dinner table Reel on Sat 30 Jan.",
      message: "Chinese New Year is about family gathering, so dining tables are the focus for reunion dinners.",
      offer: "Gloria and Luna dining tables 30% off. Twin discount to be confirmed.",
      products: [],
      startDate: "2027-01-16",
      endDate: "2027-02-05",
    },
  ],
};

export const LPH_JANUARY_CAMPAIGN_SEED = WEEKS.lph;

const NOTES: Record<BrandId, string[]> = {
  lpl: [
    "Captions are written by Sopheak or Vakhim. Titles, briefs, and notes stay in English until then.",
    "Thu, 7 Jan 2027 is a remembrance poster only: no product, no promotion, and no boost.",
    "Mengheang shoots the stills for Pisey's posters.",
    "Devit confirms availability before each shoot.",
    "No posts on Sat, 2 Jan 2027 or Sun, 3 Jan 2027.",
  ],
  lph: [
    "Captions are written by Sopheak or Vakhim. Titles, briefs and notes stay in English until then.",
    "Thu, 7 Jan 2027 is a remembrance poster only: no product, no promotion, and no boost.",
    "Mengheang shoots the stills for Pisey's posters.",
    "Twin Dining Table is included in the Chinese New Year promotion. Its discount is still to be confirmed.",
    "No posts on Sat, 2 Jan 2027 or Sun, 3 Jan 2027.",
    "Team workload: Sreynich 8 phone Reels · Mengheang stills photography for Pisey's posters · Pisey 6 posters, albums and carousels · Vakhim posting and 8 multi-product boosts · Sales team optional presenter",
  ],
};

const TONE: Record<BrandId, string> = {
  lpl: "Elevated luxury. Keep the tone refined and architectural: quiet craftsmanship, warm lighting, and statement pieces. Offers, if any, are private collection events rather than a loud sale.",
  lph: "Warm and playful. Everyday home moments, light humour, and the Sales team as presenters.",
};

function isoDate(label: string): string {
  const match = /^[A-Za-z]{3}, (\d{1,2}) ([A-Za-z]{3}) (\d{4})$/.exec(label.trim());
  const month = match ? MONTHS[match[2]] : undefined;
  if (!match || !month) throw new Error(`Unreadable calendar date: ${label}`);
  return `${match[3]}-${String(month).padStart(2, "0")}-${String(Number(match[1])).padStart(2, "0")}`;
}

function assignments(post: JanuaryPost): { content: string; shoot: string; edit: string; product: string; talent: string; boost: string } {
  const video = isVideoFormat(post.format);
  const shoot = post.shoot === "sreynich" ? PEOPLE.sreynich : post.shoot === "mengheang" ? PEOPLE.mengheang : "";
  const roles = {
    content: PEOPLE.vakhim,
    shoot,
    edit: post.cover === "native" ? PEOPLE.sreynich : PEOPLE.pisey,
    product: post.devit ? PEOPLE.devit : "",
    talent: video && post.presenter ? PEOPLE.sales : "",
    boost: post.boost ? PEOPLE.vakhim : "",
  };
  if (Object.values(roles).includes(PEOPLE.sopheak)) throw new Error(`Sopheak was assigned on ${post.date}`);
  return roles;
}

function strategyFor(brand: BrandId, analysis: ShowroomAnalysis, boostRule: string): MonthStrategy {
  return {
    headline: analysis.headline,
    working: analysis.whatsWorking,
    dropped: analysis.whatsNotWorking,
    boostRule,
    boostPlan: analysis.boostPlan,
    tone: TONE[brand],
    focus: analysis.januaryStrategy,
    keyNumbers: Object.entries(analysis.keyNumbers).map(([key, value]) => ({
      label: NUMBER_LABELS[key] ?? key,
      value,
    })),
  };
}

function assertPlan(brand: BrandId, posts: JanuaryPost[], expect: { posts: number; pro: number; phone: number; design: number; boosts: number }): void {
  const video = (post: JanuaryPost) => isVideoFormat(post.format);
  const design = (post: JanuaryPost) => /carousel|poster|multi-image/i.test(post.format);
  const pro = posts.filter((post) => video(post) && post.shoot === "mengheang").length;
  const phone = posts.filter((post) => video(post) && post.shoot === "sreynich").length;
  const pieces = posts.filter(design).length;
  const boosts = posts.filter((post) => post.boost && post.products.filter((item) => item.name.trim()).length >= 2).length;
  const poster = posts.some((post) => post.date === "Thu, 7 Jan 2027" && post.format.toLowerCase().includes("poster") && !post.boost);
  if (
    posts.length !== expect.posts ||
    pro !== expect.pro ||
    phone !== expect.phone ||
    pieces !== expect.design ||
    boosts !== expect.boosts ||
    !poster
  ) {
    throw new Error(
      `${brand} January 2027 expected ${expect.posts} posts, ${expect.pro} pro Reels, ${expect.phone} phone Reels, ${expect.design} design pieces, ${expect.boosts} boosts. Got ${posts.length}, ${pro}, ${phone}, ${pieces}, ${boosts}.`,
    );
  }
}

export type SeedMonth = {
  id: string;
  brandId: BrandId;
  year: number;
  month: number;
  title: string;
  strategy: MonthStrategy;
  themes: ThemeWeek[];
  notes: { id: string; body: string }[];
  products: Product[];
  posts: Post[];
  terms: CatalogTerm[];
};

function hashLabel(label: string): string {
  let hash = 0;
  for (const char of label) hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
  return hash.toString(36);
}

function buildMonth(brand: BrandId, posts: JanuaryPost[], strategy: MonthStrategy): SeedMonth {
  const monthId = `${brand}-2027-01`;
  const products = new Map<string, { name: string; imageUrl: string; catalogName: string; usedOn: string[] }>();
  for (const post of posts) {
    for (const product of post.products) {
      const key = `${product.catalogName || product.name}\n${product.imageUrl}`;
      const found = products.get(key);
      if (found) found.usedOn.push(post.date);
      else products.set(key, { name: product.name, imageUrl: product.imageUrl, catalogName: product.catalogName || "", usedOn: [post.date] });
    }
  }
  const productRows: Product[] = [];
  let productIndex = 0;
  for (const product of products.values()) {
    productIndex += 1;
    productRows.push({
      id: `${monthId}-prod-${String(productIndex).padStart(2, "0")}`,
      role: "",
      usedOn: product.usedOn.join(", "),
      code: "",
      name: product.name,
      className: "",
      maker: "",
      sizeLabel: "",
      salesPrice: "",
      promotion: "",
      promoPrice: "",
      stockQty: "",
      agingDays: "",
      location: "",
      imageUrl: product.imageUrl,
      notes: "",
    });
  }

  const postRows: Post[] = posts.map((post) => {
    const iso = isoDate(post.date);
    const names = post.products.map((product) => product.name.trim()).filter(Boolean);
    const images = post.products.map((product) => product.imageUrl.trim()).filter(Boolean);
    const platforms = PLATFORMS.filter((name) => post.platforms.includes(name)) as Post["platforms"];
    return {
      id: `${monthId}-${iso}`,
      brandId: brand,
      monthId,
      postDate: iso,
      title: post.title,
      theme: post.theme,
      pillar: post.pillar,
      platforms,
      format: post.format,
      productName: names.join("\n"),
      imageLinks: images.join("\n"),
      designDirection: post.creativeBrief,
      toneNote: post.toneNote,
      captionKhmer: "",
      captionEnglish: "",
      hashtags: "",
      status: normalizeStatus(brand === "lph" ? "Planned" : post.status),
      boost: post.boost,
      boostObjective: post.boost ? post.boostObjective : "None (organic)",
      roles: assignments(post),
      postTime: brand === "lpl" ? "7:00 PM" : recommendedPostTime(post.creativeBrief),
      updatedBy: "",
      updatedAt: "",
      photoUpdatedAt: "",
      uploadedPhotoIds: [],
      photoOrder: [],
      checklist: {},
      syncedReportKeys: [],
      comments: [],
      activity: [],
    };
  });

  const terms: CatalogTerm[] = [];
  const kinds = [
    ["format", (post: JanuaryPost) => post.format],
    ["pillar", (post: JanuaryPost) => post.pillar],
    ["theme", (post: JanuaryPost) => post.theme],
  ] as const;
  for (const [kind, read] of kinds) {
    const labels = [...new Set(posts.map(read).map((label) => label.trim()).filter(Boolean))];
    for (const [index, label] of labels.entries()) {
      terms.push({
        id: `ct-${brand}-${kind.slice(0, 3)}-${hashLabel(label)}`,
        kind,
        label,
      });
      void index;
    }
  }

  return {
    id: monthId,
    brandId: brand,
    year: 2027,
    month: 1,
    title: "January 2027",
    strategy,
    themes: WEEKS[brand].map((theme, index) => ({
      id: `${monthId}-week-${index + 1}`,
      label: theme.label,
      summary: visibleNote(theme.summary),
      message: theme.message,
      offer: theme.offer,
      products: theme.products,
      startDate: theme.startDate,
      endDate: theme.endDate,
    })),
    notes: NOTES[brand].map((body, index) => ({ id: `${monthId}-note-${index + 1}`, body: visibleNote(body) })).filter((note) => note.body),
    products: productRows,
    posts: postRows,
    terms,
  };
}

export function buildJanuarySeed(): { team: TeamMember[]; months: SeedMonth[] } {
  const lpl = JANUARY_POSTS.lpl;
  const lph = JANUARY_POSTS.lph;
  assertPlan("lpl", lpl, { posts: 13, pro: 6, phone: 0, design: 7, boosts: 8 });
  assertPlan("lph", lph, { posts: 14, pro: 0, phone: 8, design: 6, boosts: 8 });
  const analysis = JANUARY_ANALYSIS;
  return {
    team: SEEDED_TEAM,
    months: [
      buildMonth("lpl", lpl, strategyFor("lpl", analysis.limperialLuxury, analysis.boostRule)),
      buildMonth("lph", lph, strategyFor("lph", analysis.lpHome, analysis.boostRule)),
    ],
  };
}

export function listsFromTerms(terms: CatalogTerm[]): CatalogLists {
  const lists: CatalogLists = { formats: [], pillars: [], themes: [] };
  for (const term of terms) {
    if (term.kind === "format") lists.formats.push(term);
    else if (term.kind === "pillar") lists.pillars.push(term);
    else if (term.kind === "theme") lists.themes.push(term);
  }
  return lists;
}

export function fallbackCalendar(brand: BrandId, monthId?: string): CalendarPayload {
  const seed = buildJanuarySeed();
  const months = seed.months.filter((month) => month.brandId === brand);
  const summaries = months.map((month) => ({
    id: month.id,
    title: month.title,
    year: month.year,
    month: month.month,
    postCount: month.posts.length,
  }));
  const chosen = monthId ? months.find((month) => month.id === monthId) ?? months[months.length - 1] ?? null : months[months.length - 1] ?? null;
  const terms = months.flatMap((month) => month.terms);
  if (!chosen) {
    return { brand: BRANDS[brand], team: seed.team, lists: listsFromTerms(terms), months: summaries, month: null };
  }
  return {
    brand: BRANDS[brand],
    team: seed.team,
    lists: listsFromTerms(terms),
    months: summaries,
    month: {
      id: chosen.id,
      title: chosen.title,
      year: chosen.year,
      month: chosen.month,
      themes: chosen.themes,
      notes: chosen.notes,
      strategy: chosen.strategy,
      posts: chosen.posts,
      products: chosen.products,
    },
  };
}
