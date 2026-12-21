import "server-only";
import { JANUARY_ANALYSIS, JANUARY_POSTS, type JanuaryPost } from "./january-2027-plan";
import { sql, transaction } from "./db";
import { isVideoFormat, type BrandId, type MonthStrategy } from "./model";

export const CALENDAR_SEED_VERSION = "8";

type RawPost = JanuaryPost;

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

const WEEKS: Record<BrandId, { label: string; summary: string }[]> = {
  lpl: [
    {
      label: "1–2 Jan · New Year, New Light",
      summary: "A grand opening reel, then the Olivier salon. Celebrate the year with light, without a sale.",
    },
    {
      label: "4–10 Jan · Timeless Classics",
      summary: "A Murano lighting Reel, the 7 Jan remembrance poster, and entrance stills for Pisey.",
    },
    {
      label: "11–17 Jan · The Art of Detail",
      summary: "The Princess reception Reel, a chandelier collection, and Lady T stills from the photo batch.",
    },
    {
      label: "18–24 Jan · Pre-CNY Home Refresh",
      summary: "A dining Reel, crystal lamp stills, and the Roslinda Reel in warm gold light.",
    },
    {
      label: "27–30 Jan · Prosperity and Hosting",
      summary: "Roslinda stills from the photo batch, then the hosting-room finale seven days before Chinese New Year.",
    },
  ],
  lph: [
    {
      label: "1–2 Jan · New Year, New Sofa Energy",
      summary: "A cheerful New Year reel, then a playful sofa comparison of Milano, Lord, and Luna.",
    },
    {
      label: "4–10 Jan · Reviews and comparisons",
      summary: "A sit test, the 7 Jan remembrance poster, and the upgraded bed review.",
    },
    {
      label: "11–17 Jan · Real Reviews, Real Comfort",
      summary: "Mengheang's one LP Home hero Reel, cosy-corner stills, and a phone dinner tour.",
    },
    {
      label: "18–24 Jan · Pre-CNY Home Refresh",
      summary: "A phone living-room refresh, a modern carousel, and round two of which corner wins.",
    },
    {
      label: "28–30 Jan · Countdown to CNY Hosting",
      summary: "Bundle stills from the photo batch, then a phone tour of a hosting-ready home.",
    },
  ],
};

const NOTES: Record<BrandId, string[]> = {
  lpl: [
    "Captions are written by Sopheak or Vakhim. Titles, briefs, and notes stay in English until then.",
    "Thu, 7 Jan 2027 is a remembrance poster only: no product, no promotion, and no boost.",
    "Mengheang shoots the stills for Pisey's posters.",
    "Devit confirms availability before each shoot.",
  ],
  lph: [
    "Captions are written by Sopheak or Vakhim. Titles, briefs, and notes stay in English until then.",
    "Thu, 7 Jan 2027 is a remembrance poster only: no product, no promotion, and no boost.",
    "The 12 Jan crystal chandelier Reel uses the verified catalog photos, or new shots from that session.",
    "Mengheang shoots the stills for Pisey's posters.",
    "Devit confirms availability before each shoot.",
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

function assignments(post: RawPost): (string | null)[] {
  const video = isVideoFormat(post.format);
  const shoot = post.shoot === "sreynich" ? PEOPLE.sreynich : post.shoot === "mengheang" ? PEOPLE.mengheang : null;
  const roles = [
    PEOPLE.vakhim,
    shoot,
    post.cover === "native" ? PEOPLE.sreynich : PEOPLE.pisey,
    post.devit ? PEOPLE.devit : null,
    video && post.presenter ? PEOPLE.sales : null,
    post.boost ? PEOPLE.vakhim : null,
  ];
  if (roles.includes(PEOPLE.sopheak)) throw new Error(`Sopheak was assigned on ${post.date}`);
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

type Query = <T = Record<string, unknown>>(text: string, params?: unknown[]) => Promise<T[]>;

async function replaceMonth(query: Query, brand: BrandId, posts: RawPost[], strategy: MonthStrategy): Promise<void> {
  const monthId = `${brand}-2027-01`;
  await query("delete from posts where month_id = $1 and brand_id = $2", [monthId, brand]);
  await query("delete from products where month_id = $1 and brand_id = $2", [monthId, brand]);
  await query("delete from week_themes where month_id = $1", [monthId]);
  await query("delete from month_notes where month_id = $1", [monthId]);
  await query(
    `insert into months (id, brand_id, year, month, title, strategy)
     values ($1, $2, 2027, 1, 'January 2027', $3)
     on conflict (id) do update set title = excluded.title, strategy = excluded.strategy`,
    [monthId, brand, JSON.stringify(strategy)],
  );
  for (const [index, theme] of WEEKS[brand].entries()) {
    await query("insert into week_themes (id, month_id, label, summary, sort_order) values ($1, $2, $3, $4, $5)", [
      `${monthId}-week-${index + 1}`,
      monthId,
      theme.label,
      theme.summary,
      index + 1,
    ]);
  }
  for (const [index, body] of NOTES[brand].entries()) {
    await query("insert into month_notes (id, month_id, body, sort_order) values ($1, $2, $3, $4)", [
      `${monthId}-note-${index + 1}`,
      monthId,
      body,
      index + 1,
    ]);
  }

  const products = new Map<string, { name: string; imageUrl: string; catalogName: string; usedOn: string[] }>();
  for (const post of posts) {
    for (const product of post.products) {
      const key = `${product.catalogName || product.name}\n${product.imageUrl}`;
      const found = products.get(key);
      if (found) found.usedOn.push(post.date);
      else products.set(key, { name: product.name, imageUrl: product.imageUrl, catalogName: product.catalogName || "", usedOn: [post.date] });
    }
  }
  let productIndex = 0;
  for (const product of products.values()) {
    productIndex += 1;
    await query(
      `insert into products (
         id, brand_id, month_id, role, used_on, code, name, class_name, maker, size_label,
         sales_price, promotion, promo_price, stock_qty, aging_days, location, image_url, notes
       ) values ($1,$2,$3,'',$4,$5,$6,'','','','','','','','','',$7,'')`,
      [`${monthId}-prod-${String(productIndex).padStart(2, "0")}`, brand, monthId, product.usedOn.join(", "), product.catalogName, product.name, product.imageUrl],
    );
  }

  for (const post of posts) {
    const iso = isoDate(post.date);
    const names = post.products.map((product) => product.name.trim()).filter(Boolean);
    const images = post.products.map((product) => product.imageUrl.trim()).filter(Boolean);
    const platforms = PLATFORMS.filter((name) => post.platforms.includes(name));
    const [content, shoot, edit, product, talent, boostOwner] = assignments(post);
    await query(
      `insert into posts (
         id, brand_id, month_id, post_date, title, theme, pillar, platforms, format, product_name, image_links,
         design_direction, tone_note, caption_khmer, caption_english, hashtags, status, boost, boost_objective,
         content_member_id, shoot_member_id, edit_member_id, product_member_id, talent_member_id, boost_member_id, updated_by
       ) values (
         $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,'','','',$14,$15,$16,$17,$18,$19,$20,$21,$22,''
       )`,
      [
        `${monthId}-${iso}`,
        brand,
        monthId,
        iso,
        post.title,
        post.theme,
        post.pillar,
        platforms.join(", "),
        post.format,
        names.join("\n"),
        images.join("\n"),
        post.creativeBrief,
        post.toneNote,
        post.status,
        post.boost,
        post.boost ? post.boostObjective : "None (organic)",
        content,
        shoot,
        edit,
        product,
        talent,
        boostOwner,
      ],
    );
  }

  const kinds = [
    ["format", (post: RawPost) => post.format],
    ["pillar", (post: RawPost) => post.pillar],
    ["theme", (post: RawPost) => post.theme],
  ] as const;
  for (const [kind, read] of kinds) {
    const labels = [...new Set(posts.map(read).map((label) => label.trim()).filter(Boolean))];
    for (const [index, label] of labels.entries()) {
      let hash = 0;
      for (const char of label) hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
      await query(
        `insert into catalog_terms (id, brand_id, kind, label, sort_order)
         values ($1, $2, $3, $4, $5)
         on conflict (brand_id, kind, label) do nothing`,
        [`ct-${brand}-${kind.slice(0, 3)}-${hash.toString(36)}`, brand, kind, label, 200 + index],
      );
    }
  }
  await query(
    `delete from catalog_terms ct
     where ct.brand_id = $1
       and not exists (
         select 1 from posts p
         where p.brand_id = ct.brand_id
           and (
             (ct.kind = 'format' and btrim(p.format) = ct.label)
             or (ct.kind = 'pillar' and btrim(p.pillar) = ct.label)
             or (ct.kind = 'theme' and btrim(p.theme) = ct.label)
           )
       )`,
    [brand],
  );
}

function assertPlan(brand: BrandId, posts: RawPost[], expect: { posts: number; pro: number; phone: number; design: number; boosts: number }): void {
  const video = (post: RawPost) => isVideoFormat(post.format);
  const design = (post: RawPost) => /carousel|poster|multi-image/i.test(post.format);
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

let inflight: Promise<void> | null = null;
let done = false;

async function applySeed(): Promise<void> {
  const lpl = JANUARY_POSTS.lpl;
  const lph = JANUARY_POSTS.lph;
  assertPlan("lpl", lpl, { posts: 13, pro: 8, phone: 0, design: 5, boosts: 8 });
  assertPlan("lph", lph, { posts: 13, pro: 1, phone: 8, design: 4, boosts: 8 });
  const analysis = JANUARY_ANALYSIS;
  await transaction(async (query) => {
    await query("select pg_advisory_xact_lock(7272742)");
    await query(
      "insert into app_secrets (key, value) values ('calendar_seed_version', '0') on conflict (key) do nothing",
    );
    const rows = await query<{ value: string }>("select value from app_secrets where key = 'calendar_seed_version' for update");
    if (rows[0]?.value === CALENDAR_SEED_VERSION) return;
    await replaceMonth(query, "lpl", lpl, strategyFor("lpl", analysis.limperialLuxury, analysis.boostRule));
    await replaceMonth(query, "lph", lph, strategyFor("lph", analysis.lpHome, analysis.boostRule));
    await query("update app_secrets set value = $1 where key = 'calendar_seed_version'", [CALENDAR_SEED_VERSION]);
  });
}

export function ensureCalendarSeed(): Promise<void> {
  if (done) return Promise.resolve();
  if (!inflight) {
    inflight = applySeed()
      .then(() => {
        done = true;
      })
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

export async function calendarSeedVersion(): Promise<string> {
  const rows = await sql<{ value: string }>("select value from app_secrets where key = 'calendar_seed_version'");
  return rows[0]?.value ?? "";
}
