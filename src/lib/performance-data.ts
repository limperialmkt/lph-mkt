import type { BrandId } from "./model";

export type PerfKpi = { label: string; value: string; delta: string; sub: string };
export type PerfShare = { label: string; share: string };
export type PerfExtra = { label: string; value: string; delta: string; sub: string };
export type PerfCadence = { period: string; pieces: string; mix: string; result: string };
export type PerfPost = {
  title: string;
  subtitle: string;
  format: string;
  date: string;
  views: string;
  viewers: string;
  interactions: string;
  distribution: string;
  note: string;
  tone: "top" | "weak";
  thumbnailUrl: string;
  postUrl: string;
  postUrlLabel: string;
};
export type PerfAd = {
  name: string;
  gloss: string;
  objective: string;
  status: "Active" | "Paused" | "Completed";
  started: string;
  spend: string;
  results: string;
  costPerResult: string;
  views: string;
  viewers: string;
  thumbnailUrl: string;
  postUrl: string;
  postUrlLabel: string;
};
export type PerfSnapshot = {
  showroom: BrandId;
  seedVersion: number;
  page: string;
  followers: string;
  window: string;
  channel: string;
  synced: string;
  adNote: string;
  kpis: PerfKpi[];
  audience: { nonFollowers: string; followers: string };
  formats: PerfShare[];
  extras: PerfExtra[];
  interactions: { followers: string; nonFollowers: string };
  cadence: PerfCadence | null;
  posts: PerfPost[];
  ads: PerfAd[];
  takeaways: string[];
};

const SYNCED = "Synced Dec 17, 2026 · Meta Business Suite";
export const PERFORMANCE_SEED_VERSION = 2;
const LPL_AD_CENTER = "https://business.facebook.com/latest/ad_center/all_ads?asset_id=275869203149713&business_id=1180044967077791";
const LPL_POSTS = "https://business.facebook.com/latest/posts/published_posts?asset_id=275869203149713&business_id=1180044967077791";
const LPH_ADS = "https://business.facebook.com/latest/insights/content_ads?business_id=1241455557121799&asset_id=113079668339189";
const LPH_REELS = "https://www.facebook.com/lphomefurniture/reels";

export const PERFORMANCE_SEED: Record<BrandId, PerfSnapshot> = {
  lpl: {
    showroom: "lpl",
    seedVersion: PERFORMANCE_SEED_VERSION,
    page: "Limperial Luxury",
    followers: "25K",
    window: "Nov 17 – Dec 16, 2026",
    channel: "Facebook, 30 days",
    synced: SYNCED,
    adNote: "Ad account: Limperial Home Trading Co., Ltd. · Last 60 days $0 / 0 ads · Past 12 months Dec 18, 2025 – Dec 17, 2026",
    kpis: [
      { label: "Views (30d)", value: "59,544", delta: "+82%", sub: "vs prior 30d" },
      { label: "3-Second Views", value: "8,764", delta: "+277%", sub: "142 1-min views (+71%)" },
      { label: "Non-Follower Reach", value: "65%", delta: "", sub: "35% followers" },
      { label: "Ad Spend (Last 60d)", value: "$0", delta: "", sub: "0 active ads (Oct 18 – Dec 16)" },
    ],
    audience: { nonFollowers: "65%", followers: "35%" },
    formats: [
      { label: "Reels", share: "74.2%" },
      { label: "Multi-photo", share: "18.6%" },
      { label: "Photo", share: "3.7%" },
      { label: "Other", share: "2.5%" },
      { label: "Stories", share: "1.0%" },
    ],
    extras: [],
    interactions: { followers: "", nonFollowers: "" },
    cadence: null,
    posts: [
      { title: "សិក្ខាបទបង្កសម្រស់បំផុតសម្រាប់អ្នកនៃសម្រស់ឈើឆ្អឹងសហវត្ស Classic និងគុណភាព Italy 🇮🇹👑", subtitle: "Classic Italian Luxury Wood Craftsmanship Reel", format: "Reel", date: "Nov 30, 7:00 PM", views: "8,754", viewers: "—", interactions: "—", distribution: "Organic", note: "", tone: "top", thumbnailUrl: "/meta-thumbs/lpl-post-1.jpg", postUrl: "https://www.facebook.com/reel/1122934567413626", postUrlLabel: "View post" },
      { title: "ការផ្តល់ជូនពិសេសសម្រាប់ចុងឆ្នាំ 2026 បញ្ចុះតម្លៃរហូតដល់ 50% លើចង្កៀង... 💎", subtitle: "Year-End 2026 Exclusive — Up to 50% Off Chandeliers Reel", format: "Reel", date: "Dec 10, 7:00 PM", views: "7,964", viewers: "—", interactions: "—", distribution: "Organic", note: "", tone: "top", thumbnailUrl: "/meta-thumbs/lpl-post-2.jpg", postUrl: "https://www.facebook.com/reel/1836605740881550", postUrlLabel: "View post" },
      { title: "Maria Therese Collection 💎 ការចេញដំណើរក្នុងប្រវត្តិការប្រគល់សិល្បៈដែលមិនអាចសាបសូន្យ", subtitle: "Maria Therese Collection Reel", format: "Reel", date: "Nov 29, 11:00 AM", views: "520", viewers: "368", interactions: "19", distribution: "Organic", note: "", tone: "top", thumbnailUrl: "/meta-thumbs/lpl-post-3.jpg", postUrl: "https://www.facebook.com/reel/3239157752946518", postUrlLabel: "View post" },
      { title: "Maria Therese Story", subtitle: "", format: "Story", date: "Nov 29, 11:01 AM", views: "35", viewers: "—", interactions: "—", distribution: "Organic", note: "", tone: "weak", thumbnailUrl: "", postUrl: LPL_POSTS, postUrlLabel: "Open in Meta" },
      { title: "Photo Stories (2)", subtitle: "", format: "Story", date: "Nov 29", views: "26 & 14", viewers: "—", interactions: "—", distribution: "Organic", note: "", tone: "weak", thumbnailUrl: "", postUrl: LPL_POSTS, postUrlLabel: "Open in Meta" },
      { title: "Video Story", subtitle: "", format: "Story", date: "Nov 30, 11:25 AM", views: "0", viewers: "0", interactions: "0", distribution: "Organic", note: "", tone: "weak", thumbnailUrl: "", postUrl: LPL_POSTS, postUrlLabel: "Open in Meta" },
    ],
    ads: [
      { name: "FB Reel (Mo Harris)", gloss: "Aug 5 Facebook Reel — Video views", objective: "Video views", status: "Paused", started: "Aug 5, 2026", spend: "$21.14", results: "9,015 ThruPlays", costPerResult: "", views: "50,625", viewers: "40,933", thumbnailUrl: "/meta-thumbs/lpl-ad-1.jpg", postUrl: LPL_AD_CENTER, postUrlLabel: "Open in Meta" },
      { name: "FB Post", gloss: "Aug 5 Facebook Post — Post engagements", objective: "Post engagements", status: "Paused", started: "Aug 5, 2026", spend: "$29.95", results: "2,822 engagements", costPerResult: "", views: "45,136", viewers: "—", thumbnailUrl: "/meta-thumbs/lpl-ad-2.jpg", postUrl: LPL_AD_CENTER, postUrlLabel: "Open in Meta" },
      { name: "IG Reel (Min Tena)", gloss: "Feb 19 Instagram Reel — Profile visits", objective: "Profile visits", status: "Completed", started: "Feb 19, 2026", spend: "$10.63", results: "111 visits", costPerResult: "~$0.10/visit", views: "12,760", viewers: "—", thumbnailUrl: "/meta-thumbs/lpl-ad-3.jpg", postUrl: LPL_AD_CENTER, postUrlLabel: "Open in Meta" },
      { name: "FB Post", gloss: "Jan 16 Facebook Post — Messages", objective: "Messages", status: "Paused", started: "Jan 16, 2026", spend: "$4.72", results: "1 conversation", costPerResult: "", views: "2,195", viewers: "—", thumbnailUrl: "", postUrl: LPL_AD_CENTER, postUrlLabel: "Open in Meta" },
      { name: "FB Post", gloss: "Jan 12 Facebook Post — Messages", objective: "Messages", status: "Paused", started: "Jan 12, 2026", spend: "$13.24", results: "3 conversations", costPerResult: "", views: "11,470", viewers: "—", thumbnailUrl: "", postUrl: LPL_AD_CENTER, postUrlLabel: "Open in Meta" },
      { name: "FB Post", gloss: "Jan 5 Facebook Post — Messages", objective: "Messages", status: "Paused", started: "Jan 5, 2026", spend: "$22.38", results: "10 conversations", costPerResult: "", views: "10,147", viewers: "—", thumbnailUrl: "", postUrl: LPL_AD_CENTER, postUrlLabel: "Open in Meta" },
      { name: "IG Reel", gloss: "Dec 5, 2025 Instagram Reel — Profile visits", objective: "Profile visits", status: "Paused", started: "Dec 5, 2025", spend: "$116.52", results: "625 visits", costPerResult: "~$0.19/visit", views: "56,019", viewers: "—", thumbnailUrl: "", postUrl: LPL_AD_CENTER, postUrlLabel: "Open in Meta" },
    ],
    takeaways: [
      "Reels (74.2%) and multi-photo carousels (18.6%) drive 92.8% of all views; space posts out across the week instead of publishing minutes apart.",
      "Most of the 59.5K monthly views come from older Reels circulating to non-followers (65%); keep fresh luxury collection Reels steady.",
      "No ads ran in the last 60 days—historically, Reels video/engagement boosts ($21–$30 for 45K–50K views) and IG profile-visit Reels ($0.10–$0.19/visit) stretched budget farthest.",
    ],
  },
  lph: {
    showroom: "lph",
    seedVersion: PERFORMANCE_SEED_VERSION,
    page: "LP Home",
    followers: "11K",
    window: "Nov 16 – Dec 15, 2026",
    channel: "Facebook, 30 days",
    synced: SYNCED,
    adNote: "Nov 16 – Dec 15, 2026 · Get Messages · created by Min Tena",
    kpis: [
      { label: "Views (30d)", value: "71.7K", delta: "-37.3%", sub: "25.2K viewers (-56%)" },
      { label: "Link Clicks", value: "1.6K", delta: "+31.3%", sub: "4.2K page visits (-12.5%)" },
      { label: "Conversations Started", value: "125", delta: "-50.4%", sub: "460 interactions (-23.7%)" },
      { label: "Ad Spend (30d, 4 ads)", value: "$146.83", delta: "", sub: "81 ad conversations ($1.81 avg)" },
    ],
    audience: { nonFollowers: "84.2%", followers: "15.8%" },
    formats: [],
    extras: [
      { label: "3-Second Views", value: "11.5K", delta: "-40.9%", sub: "" },
      { label: "Net Follows", value: "+52", delta: "", sub: "66 new, 14 unfollows" },
    ],
    interactions: { followers: "229", nonFollowers: "231" },
    cadence: {
      period: "Dec 6 – 12",
      pieces: "26 pieces",
      mix: "8 FB posts, 6 FB stories, 8 IG posts, 4 IG stories",
      result: "6.7K FB views, 556 IG reach, 32 new contacts",
    },
    posts: [
      { title: "ប្រម៉ូសិនចុងឆ្នាំ បញ្ចុះតម្លៃរហូតដល់ 50% លើ...", subtitle: "Year-End Promo — Up to 50% Off", format: "Multi-media", date: "Dec 7, 3:25 PM", views: "13,126", viewers: "4,596", interactions: "31", distribution: "Boosted", note: "12.3K ads", tone: "top", thumbnailUrl: "/meta-thumbs/lph-post-1.jpg", postUrl: "https://www.facebook.com/lphomefurniture/posts/pfbid0qS7ntovDhGP7S2NF26w87uaHeqQk33cFz89pUTjfw7dCbmkQVWTsAP1Rt4fTsn2ul", postUrlLabel: "View post" },
      { title: "❗ បញ្ចុះតម្លៃ 30% ទៅលើគ្រែគេងជា...", subtitle: "30% Off Beds", format: "Reel", date: "Nov 26, 10:32 AM", views: "2,685", viewers: "2,744", interactions: "15", distribution: "Boosted", note: "2K ads", tone: "top", thumbnailUrl: "/meta-thumbs/lph-post-2.jpg", postUrl: LPH_REELS, postUrlLabel: "Open Reels" },
      { title: "ស្រាលឡើងណាបង ❗ ការបញ្ចុះតម្លៃទៅ...", subtitle: "So Lightweight! Special Discount", format: "Reel", date: "Nov 28, 10:38 AM", views: "1,878", viewers: "1,136", interactions: "16", distribution: "Boosted", note: "1K ads", tone: "top", thumbnailUrl: "/meta-thumbs/lph-post-3.jpg", postUrl: "https://www.facebook.com/reel/1832043044747723/", postUrlLabel: "View post" },
      { title: "❗ បញ្ចុះតម្លៃ 30% ទៅលើគ្រែគេងជាច្រើនប្រ...", subtitle: "30% Off Multiple Bed Styles", format: "Reel", date: "Nov 21, 7:00 PM", views: "1,199", viewers: "963", interactions: "13", distribution: "Organic", note: "", tone: "top", thumbnailUrl: "/meta-thumbs/lph-post-4.jpg", postUrl: LPH_REELS, postUrlLabel: "Open Reels" },
      { title: "LP Home Christmas Sale បញ្ចុះតម្លៃពិ...", subtitle: "LP Home Christmas Sale", format: "Reel", date: "Dec 9, 9:32 AM", views: "1,037", viewers: "571", interactions: "34", distribution: "Organic", note: "highest engagement", tone: "top", thumbnailUrl: "/meta-thumbs/lph-post-5.jpg", postUrl: LPH_REELS, postUrlLabel: "Open Reels" },
      { title: "ប្រម៉ូសិនចុងឆ្នាំពី LP Home មកដល់ហើយបង...", subtitle: "Year-End Promo from LP Home", format: "Reel", date: "Dec 3, 7:00 PM", views: "981", viewers: "596", interactions: "15", distribution: "Organic", note: "", tone: "top", thumbnailUrl: "/meta-thumbs/lph-post-6.jpg", postUrl: LPH_REELS, postUrlLabel: "Open Reels" },
      { title: "Stories", subtitle: "", format: "Story", date: "—", views: "0–50", viewers: "—", interactions: "—", distribution: "Organic", note: "e.g. 24, 26, 47 views; most unboosted posts under 1,000 views", tone: "weak", thumbnailUrl: "", postUrl: "", postUrlLabel: "" },
    ],
    ads: [
      { name: "ប្រម៉ូសិនចុងឆ្នាំ បញ្ចុះតម្លៃរហូតដល់ 50%...", gloss: "Year-end up to 50% off", objective: "Get Messages", status: "Active", started: "", spend: "$49.76", results: "32 conversations", costPerResult: "$1.55/result", views: "12,417", viewers: "4,281", thumbnailUrl: "/meta-thumbs/lph-ad-1.jpg", postUrl: "https://www.facebook.com/lphomefurniture/posts/pfbid0qS7ntovDhGP7S2NF26w87uaHeqQk33cFz89pUTjfw7dCbmkQVWTsAP1Rt4fTsn2ul", postUrlLabel: "View post" },
      { name: "ម៉ូតកំពុងពេញនិយមខ្លាំង! ម៉ូតមើលមិនចេះសាំ!", gloss: "Trending timeless styles", objective: "Get Messages", status: "Paused", started: "", spend: "$72.23", results: "23 conversations", costPerResult: "$3.14/result", views: "11,812", viewers: "4,014", thumbnailUrl: "/meta-thumbs/lph-ad-2.jpg", postUrl: LPH_ADS, postUrlLabel: "Open in Meta" },
      { name: "ស្រាលឡើងណាបង ❗", gloss: "So lightweight!", objective: "Get Messages", status: "Paused", started: "", spend: "$3.40", results: "0 conversations", costPerResult: "—", views: "1,073", viewers: "686", thumbnailUrl: "/meta-thumbs/lph-ad-3.jpg", postUrl: "https://www.facebook.com/reel/1832043044747723/", postUrlLabel: "View post" },
      { name: "រកឯណាបាន ចង្កៀងស្អាតដែលប្រណីត ហើយគុណភាពខ្ពស់...", gloss: "Luxury high-quality chandelier", objective: "Get Messages", status: "Paused", started: "", spend: "$21.44", results: "26 conversations", costPerResult: "$0.82/result", views: "9,897", viewers: "8,116", thumbnailUrl: "", postUrl: LPH_ADS, postUrlLabel: "Open in Meta" },
    ],
    takeaways: [
      "Product-specific lamp/chandelier ad ($0.82/conv) and 50% year-end promo ($1.55/conv) beat the generic style ad ($3.14/conv) by 2x–4x—shift spend to hero products and clear promos.",
      "Link clicks jumped +31.3% (1.6K) despite lower total views (-37.3%), showing warmer buyer intent.",
      "Crossposted Reels (like Dec 9 with 34 interactions) lead organic engagement; keep Stories light and focus production on Reels.",
    ],
  },
};

const FORBIDDEN_KEYS = new Set([
  "costing",
  "margin",
  "salesprice",
  "promoprice",
  "productcode",
  "size",
  "stockqty",
  "agingdays",
  "daysinstock",
  "showroomlocation",
]);

function hasForbiddenKey(value: unknown): boolean {
  if (!value || typeof value !== "object") return false;
  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    const flat = key.toLowerCase().replace(/[^a-z]/g, "");
    if (FORBIDDEN_KEYS.has(flat)) return true;
    if (hasForbiddenKey(child)) return true;
  }
  return false;
}

function text(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\u0000/g, "").replace(/\s+/g, " ").trim().slice(0, max);
}

function readList<T>(value: unknown, max: number, read: (item: unknown) => T | null): T[] | null {
  if (!Array.isArray(value) || value.length > max) return null;
  const items: T[] = [];
  for (const item of value) {
    const next = read(item);
    if (!next) return null;
    items.push(next);
  }
  return items;
}

export function readSnapshot(showroom: BrandId, value: unknown): { snapshot: PerfSnapshot } | { error: string } {
  if (!value || typeof value !== "object" || Array.isArray(value)) return { error: "Send the performance snapshot." };
  if (hasForbiddenKey(value)) return { error: "That snapshot includes a field this hub does not keep." };
  const body = value as Record<string, unknown>;
  if (body.showroom !== showroom) return { error: "Choose a showroom." };
  const kpis = readList(body.kpis, 6, (item) => {
    if (!item || typeof item !== "object") return null;
    const row = item as Record<string, unknown>;
    const label = text(row.label, 80);
    const figure = text(row.value, 40);
    if (!label || !figure) return null;
    return { label, value: figure, delta: text(row.delta, 20), sub: text(row.sub, 120) };
  });
  if (!kpis || kpis.length < 1) return { error: "Add the KPI cards." };
  const audience = body.audience;
  if (!audience || typeof audience !== "object") return { error: "Add the audience split." };
  const audienceRow = audience as Record<string, unknown>;
  const nonFollowers = text(audienceRow.nonFollowers, 20);
  const followers = text(audienceRow.followers, 20);
  if (!nonFollowers || !followers) return { error: "Add the audience split." };
  const formats = readList(body.formats, 8, (item) => {
    if (!item || typeof item !== "object") return null;
    const row = item as Record<string, unknown>;
    const label = text(row.label, 40);
    const share = text(row.share, 20);
    if (!label || !share) return null;
    return { label, share };
  });
  const extras = readList(body.extras, 8, (item) => {
    if (!item || typeof item !== "object") return null;
    const row = item as Record<string, unknown>;
    const label = text(row.label, 80);
    const figure = text(row.value, 40);
    if (!label || !figure) return null;
    return { label, value: figure, delta: text(row.delta, 20), sub: text(row.sub, 80) };
  });
  const posts = readList(body.posts, 40, (item) => {
    if (!item || typeof item !== "object") return null;
    const row = item as Record<string, unknown>;
    const title = text(row.title, 400);
    const tone = row.tone === "weak" ? "weak" : row.tone === "top" ? "top" : "";
    const distribution = text(row.distribution, 20);
    if (!title || !tone) return null;
    if (distribution && !["Organic", "Boosted", "Paid"].includes(distribution)) return null;
    return {
      title,
      subtitle: text(row.subtitle, 180),
      format: text(row.format, 40),
      date: text(row.date, 40),
      views: text(row.views, 40),
      viewers: text(row.viewers, 40),
      interactions: text(row.interactions, 40),
      distribution,
      note: text(row.note, 160),
      tone,
      thumbnailUrl: safeThumbnailUrl(text(row.thumbnailUrl, 500_000)),
      postUrl: safePostUrl(text(row.postUrl, 500)),
      postUrlLabel: text(row.postUrlLabel, 40),
    } satisfies PerfPost;
  });
  const ads = readList(body.ads, 40, (item) => {
    if (!item || typeof item !== "object") return null;
    const row = item as Record<string, unknown>;
    const name = text(row.name, 240);
    const status = text(row.status, 20);
    if (!name || !["Active", "Paused", "Completed"].includes(status)) return null;
    return {
      name,
      gloss: text(row.gloss, 120),
      objective: text(row.objective, 40),
      status: status as PerfAd["status"],
      started: text(row.started, 40),
      spend: text(row.spend, 20),
      results: text(row.results, 80),
      costPerResult: text(row.costPerResult, 40),
      views: text(row.views, 40),
      viewers: text(row.viewers, 40),
      thumbnailUrl: safeThumbnailUrl(text(row.thumbnailUrl, 500_000)),
      postUrl: safePostUrl(text(row.postUrl, 500)),
      postUrlLabel: text(row.postUrlLabel, 40),
    } satisfies PerfAd;
  });
  const takeaways = readList(body.takeaways, 6, (item) => {
    const line = text(item, 400);
    return line || null;
  });
  if (!formats || !extras || !posts || !ads || !takeaways) return { error: "That snapshot could not be read." };
  let cadence: PerfCadence | null = null;
  if (body.cadence && typeof body.cadence === "object") {
    const row = body.cadence as Record<string, unknown>;
    const pieces = text(row.pieces, 40);
    if (pieces) {
      cadence = {
        period: text(row.period, 40),
        pieces,
        mix: text(row.mix, 160),
        result: text(row.result, 160),
      };
    }
  }
  const interactions = body.interactions && typeof body.interactions === "object" ? (body.interactions as Record<string, unknown>) : {};
  const page = text(body.page, 80);
  const windowLabel = text(body.window, 80);
  const synced = text(body.synced, 80);
  if (!page || !windowLabel || !synced) return { error: "Add the page, the window, and the sync label." };
  return {
    snapshot: {
      showroom,
      seedVersion: PERFORMANCE_SEED_VERSION,
      page,
      followers: text(body.followers, 20),
      window: windowLabel,
      channel: text(body.channel, 80),
      synced,
      adNote: text(body.adNote, 240),
      kpis,
      audience: { nonFollowers, followers },
      formats,
      extras,
      interactions: { followers: text(interactions.followers, 20), nonFollowers: text(interactions.nonFollowers, 20) },
      cadence,
      posts,
      ads,
      takeaways,
    },
  };
}

export function safeThumbnailUrl(value: string): string {
  const raw = value.trim();
  if (!raw) return "";
  if (/^\/meta-thumbs\/[a-z0-9][a-z0-9._-]*\.(jpg|jpeg|png|webp)$/i.test(raw)) return raw;
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[a-z0-9+/=\s]+$/i.test(raw) && raw.length <= 500_000) return raw.replace(/\s/g, "");
  if (raw.length > 500 || !/^https:\/\//i.test(raw)) return "";
  try {
    return new URL(raw).protocol === "https:" ? raw : "";
  } catch {
    return "";
  }
}

export function safePostUrl(value: string): string {
  const raw = value.trim();
  if (!raw || raw.length > 500 || !/^https:\/\//i.test(raw)) return "";
  try {
    return new URL(raw).protocol === "https:" ? raw : "";
  } catch {
    return "";
  }
}

export function shareNumber(value: string): number {
  const number = Number(value.replace("%", "").replace(/,/g, "").trim());
  return Number.isFinite(number) ? number : 0;
}

export function costNumber(value: string): number | null {
  const match = /^\$(\d+(?:\.\d+)?)/.exec(value.trim());
  if (!match) return null;
  return Number(match[1]);
}
