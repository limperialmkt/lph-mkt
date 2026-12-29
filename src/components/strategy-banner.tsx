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
  const brand = posts[0]?.brandId === "lph" ? "lph" : "lpl";
  const focus =
    brand === "lph"
      ? "Sreynich shoots the phone Reels. Mengheang shoots the stills for Pisey's posters."
      : phone === 0
        ? "Mengheang shoots the Reels and the stills for Pisey's posters."
        : `Sreynich shoots the phone Reels. Mengheang shoots the hero Reel (${pro}) and the stills for Pisey's posters.`;
  return (
    <details className="strategy">
      <summary>Jan 2027 Strategy & Boost Focus <span className="strategy-chevron" aria-hidden="true">›</span></summary>
      <p className="workload">{workloadLine(posts[0]?.brandId === "lph" ? "lph" : "lpl")}</p>
      <ul className="workload">
        {rows.map((row) => (
          <li key={row.name} className={row.ok ? "ok" : "off"}>
            <strong>{row.name}{row.name === "Sales team" ? " · Optional" : ""}</strong> {row.now}
            {row.plan ? <em>{row.plan}</em> : null}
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
