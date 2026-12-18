"use client";

import { januaryWorkload, workloadLine, type MonthStrategy, type Post, type TeamMember } from "../lib/model";

export function StrategyBanner({
  strategy,
  posts,
  members,
}: {
  strategy: MonthStrategy;
  posts: Post[];
  members: TeamMember[];
}) {
  const phone = posts.filter((post) => post.format.toLowerCase().includes("reel") && members.find((member) => member.id === post.roles.shoot)?.name === "Sreynich").length;
  const pro = posts.filter((post) => post.format.toLowerCase().includes("reel") && members.find((member) => member.id === post.roles.shoot)?.name === "Mengheang").length;
  const rows = januaryWorkload(posts[0]?.brandId === "lph" ? "lph" : "lpl", posts, members);
  const focus =
    phone === 0
      ? "All video on this showroom is Mengheang's. Carousel stills are one photo batch for Pisey."
      : `Phone Reels are Sreynich's. Mengheang's hero video on this showroom: ${pro}. Carousel stills are one photo batch for Pisey.`;
  return (
    <details className="strategy" open>
      <summary>Jan 2027 Strategy & Boost Focus</summary>
      <p className="workload">{workloadLine(posts, members)}</p>
      <ul className="workload">
        {rows.map((row) => (
          <li key={row.name} className={row.ok ? "ok" : "off"}>
            <strong>{row.name}</strong> {row.now}
            <em>{row.plan}</em>
          </li>
        ))}
      </ul>
      <p className="quiet">{focus}</p>
      <p>{strategy.headline}</p>
      {strategy.keyNumbers.length > 0 ? (
        <ul className="key-numbers">
          {strategy.keyNumbers.map((item) => (
            <li key={item.label}>
              <strong>{item.label}</strong> {item.value}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="strategy-grid">
        <section>
          <h2>What's working</h2>
          <ul>
            {strategy.working.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2>What's dropped</h2>
          <ul>
            {strategy.dropped.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>
      <p>
        <strong>Boost rule. </strong>
        {strategy.boostRule} {strategy.boostPlan}
      </p>
      <p>
        <strong>Tone. </strong>
        {strategy.tone}
      </p>
    </details>
  );
}
