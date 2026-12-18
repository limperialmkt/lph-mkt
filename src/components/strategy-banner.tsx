"use client";

import { januaryWorkload, type BrandId, type Post, type TeamMember } from "../lib/model";

const COPY = {
  lpl: {
    headline:
      "Reach and engagement grew strongly, driven by Reels and ads. Standalone Stories and the Instagram carousel barely reached anyone.",
    numbers: "60,042 views (+83.8%) · interactions +287.6% · net follows +625% · 51 conversations (+16.4%)",
    working: [
      "Reels carried the month: the 30 Nov craftsmanship Reel reached 8,754 organic views, and the 10 Dec chandelier Reel reached about 8,000 views with 32 interactions.",
      "A clear multi-product promo spent $11.75 for 5 messaging conversations ($2.35 each) and 1,868 views.",
      "Organic views rose 96.2%, so the brand voice is landing. Historical video boosts also scaled cheaply.",
    ],
    dropped: [
      "Standalone Stories, often only 3–77 views.",
      "The 16 Dec Instagram carousel (39 views, reach 14).",
      "Single static images and Telegram-only single-product drops.",
    ],
    boost:
      "Boost multi-product Reels and multi-image collections only, with 2–5 products in one video or post. Optimise mostly for messaging conversations (benchmark $2.35), plus two video-view boosts to widen reach. Review spend after 3–4 days and move budget to the best multi-product creative.",
    tone:
      "Elevated luxury for Limperial Luxury: quiet craftsmanship, warm light, and statement pieces. Any offer is a private collection event. Thu, 7 Jan remembrance is a poster only — no product, no promotion, no boost.",
  },
  lph: {
    headline:
      "Total views fell because paid reach dropped, but organic views and follower engagement grew. Product-specific reviews and lighting boosts started far more conversations for the spend than generic style boosts.",
    numbers: "72,419 views (−35.1%) · organic views +6.1% · follower interactions +22.4% · net follows +55",
    working: [
      "The 26 Nov Bed Review boost spent $7.14 for 6 conversations ($1.19 each).",
      "A chandelier lighting ad spent $21.44 for 26 conversations ($0.82 each), the lowest spend per conversation.",
      "The Year-End multi-image promo is active at $1.64 per conversation, with 35 conversations and 13,953 views.",
    ],
    dropped: [
      "Generic style boosts, about $3.02 per conversation.",
      "Single static photos, which drew a few hundred views and almost no interaction.",
      "Standalone Stories, and any ad that spent without starting a conversation.",
    ],
    boost:
      "Boost only multi-product Reels and multi-image collections featuring 2–5 real LP Home products (sofa sets, beds, dining sets, K9 crystal chandeliers). Optimise for messaging conversations, around $1.19–$1.64. Skip generic style creatives.",
    tone:
      "Warm and playful for LP Home: everyday home moments, light humour, and the Sales team on camera. Keep showcases product-specific, including lighting, on the way to Chinese New Year on Sat, 6 Feb 2027.",
  },
} as const;

export function StrategyBanner({ brand, posts, team }: { brand: BrandId; posts: Post[]; team: TeamMember[] }) {
  const copy = COPY[brand];
  const rows = januaryWorkload(brand, posts, team);
  const showroom = brand === "lpl" ? "Limperial Luxury" : "LP Home";
  return (
    <details className="strategy" open>
      <summary>Jan 2027 Strategy &amp; Boost Focus · {showroom}</summary>
      <p className="strategy-headline">{copy.headline}</p>
      <p className="strategy-numbers">{copy.numbers}</p>
      <div className="strategy-grid">
        <section>
          <h3>What&apos;s working</h3>
          <ul>
            {copy.working.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section>
          <h3>Dropped from the 18 Dec audit</h3>
          <ul>
            {copy.dropped.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>
      <p>
        <strong>Boost rule. </strong>
        {copy.boost}
      </p>
      <p>
        <strong>Tone. </strong>
        {copy.tone}
      </p>
      <div className="workload">
        <h3>Team workload check</h3>
        <ul>
          {rows.map((row) => (
            <li key={row.name} className={row.ok ? "ok" : "off"}>
              <strong>{row.name}</strong>
              <span>{row.now}</span>
              <em>{row.plan}</em>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
