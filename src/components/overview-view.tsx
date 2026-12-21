"use client";

import { useEffect, useState } from "react";
import { MetricCards } from "./metric-cards";
import { PerformancePanel } from "./performance-panel";
import type { PerfSnapshot } from "../lib/performance-data";
import { apiFetch } from "../lib/client-api";
import { readEditorName } from "../lib/editor";
import { appPath } from "../lib/paths";
import {
  BRANDS,
  STATUSES,
  badgeDate,
  phnomPenhDate,
  type BrandId,
  type BriefShowroom,
  type MorningBrief,
  type Platform,
  type PulsePost,
  type ShowroomMetrics,
  type Status,
  briefShowroomLabel,
} from "../lib/model";

type OverviewData = {
  metrics: ShowroomMetrics;
  byStatus: Record<Status, number>;
  byPlatform: Record<Platform, number>;
  upcoming: PulsePost[];
  today: string;
  brief: MorningBrief | null;
};

function greeting(name: string): string {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Phnom_Penh" }).format(new Date()),
  );
  const part = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
  return name ? `Good ${part}, ${name}` : `Good ${part}`;
}

function labelFor(post: PulsePost): string {
  return post.title.trim() || post.productName.split("\n")[0] || post.theme || "Post";
}

export function OverviewView({ brand, initial, performance }: { brand: BrandId; initial: OverviewData; performance: PerfSnapshot }) {
  const [data, setData] = useState(initial);
  const [name, setName] = useState("");
  const showroom = BRANDS[brand];
  const maxStatus = Math.max(1, ...STATUSES.map((status) => data.byStatus[status] ?? 0));

  useEffect(() => {
    const sync = () => setName(readEditorName());
    sync();
    window.addEventListener("lph-name", sync);
    return () => window.removeEventListener("lph-name", sync);
  }, []);

  useEffect(() => {
    const load = () => {
      void apiFetch(`/api/overview?brand=${brand}`)
        .then(async (response) => {
          if (!response.ok) return;
          setData((await response.json()) as OverviewData);
        })
        .catch(() => undefined);
    };
    window.addEventListener("lph-remote", load);
    return () => window.removeEventListener("lph-remote", load);
  }, [brand]);

  const highlights = (data.brief?.items ?? []).slice(0, 3);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>{greeting(name)}</h1>
          <p className="lede">{badgeDate(data.today || phnomPenhDate())}</p>
        </div>
        <span className="showroom-badge">{showroom.name}</span>
      </div>
      <PerformancePanel brand={brand} initial={performance} />
      <h2 className="calendar-label">Content calendar</h2>
      <MetricCards metrics={data.metrics} />
      <section className="panel brief-preview">
        <div className="panel-head">
          <div>
            <h2>Today&apos;s Morning Brief</h2>
            <p>{badgeDate(data.today)} · {showroom.name}</p>
          </div>
          <a className="btn" href={appPath(`/${brand}/brief/`)}>
            Open Morning Brief
          </a>
        </div>
        {highlights.length === 0 ? (
          <p className="quiet">Your daily 8:00 AM Morning Brief will appear here automatically — or add one manually.</p>
        ) : (
          <ul className="highlight-list">
            {highlights.map((item) => (
              <li key={item.id}>
                <strong>{item.title}</strong>
                <span>{item.summary || item.takeaway}</span>
                <em>{briefShowroomLabel(item.showroom as BriefShowroom)}</em>
              </li>
            ))}
          </ul>
        )}
      </section>
      <div className="widget-grid">
        <section className="panel">
          <h2>Posts by status</h2>
          <ul className="bar-list">
            {STATUSES.map((status) => (
              <li key={status}>
                <span>{status}</span>
                <span className="bar"><i style={{ width: `${((data.byStatus[status] ?? 0) / maxStatus) * 100}%` }} /></span>
                <b>{data.byStatus[status] ?? 0}</b>
              </li>
            ))}
          </ul>
        </section>
        <section className="panel">
          <h2>Posts by platform</h2>
          <ul className="bar-list">
            {(["Facebook", "Instagram", "TikTok", "Telegram"] as Platform[]).map((platform) => (
              <li key={platform}>
                <span>{platform}</span>
                <span className="bar"><i style={{ width: `${((data.byPlatform[platform] ?? 0) / Math.max(1, ...Object.values(data.byPlatform))) * 100}%` }} /></span>
                <b>{data.byPlatform[platform] ?? 0}</b>
              </li>
            ))}
          </ul>
        </section>
        <section className="panel">
          <h2>Upcoming posts this week</h2>
          {data.upcoming.length === 0 ? <p className="quiet">Nothing scheduled this week.</p> : null}
          <ul className="upcoming">
            {data.upcoming.map((post) => (
              <li key={post.id}>
                <a href={appPath(`/${brand}/calendar/?month=${brand}-${post.postDate.slice(0, 7)}&post=${post.id}`)}>
                  <strong>{labelFor(post)}</strong>
                  <small>{badgeDate(post.postDate)} · {post.status}</small>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
