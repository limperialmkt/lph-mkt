import type { ShowroomMetrics } from "../lib/model";

const TILES: { key: keyof ShowroomMetrics; label: string; tone: string }[] = [
  { key: "inPipeline", label: "In pipeline", tone: "blush" },
  { key: "dueThisWeek", label: "Due this week", tone: "sage" },
  { key: "dueThisMonth", label: "Due this month", tone: "sand" },
  { key: "posted", label: "Posted", tone: "paper" },
];

export function MetricCards({ metrics }: { metrics: ShowroomMetrics }) {
  return (
    <div className="metric-grid">
      {TILES.map((tile) => (
        <article key={tile.key} className={`metric-card tone-${tile.tone}`}>
          <p>{tile.label}</p>
          <strong>{metrics[tile.key]}</strong>
        </article>
      ))}
    </div>
  );
}
