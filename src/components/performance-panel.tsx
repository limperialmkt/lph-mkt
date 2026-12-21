"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "../lib/client-api";
import { readEditorName } from "../lib/editor";
import { noteLocalChange } from "../lib/live";
import { costNumber, safePostUrl, safeThumbnailUrl, shareNumber, type PerfAd, type PerfPost, type PerfSnapshot } from "../lib/performance-data";
import type { BrandId } from "../lib/model";
import { publicAsset } from "../lib/paths";

function deltaClass(delta: string): string {
  if (!delta) return "";
  return delta.trim().startsWith("-") ? "delta down" : "delta up";
}

function Ring({ nonFollowers, followers }: { nonFollowers: string; followers: string }) {
  const outer = shareNumber(nonFollowers);
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const length = (outer / 100) * circumference;
  return (
    <figure className="ring-block">
      <svg className="ring-chart" viewBox="0 0 120 120" role="img" aria-label={`Audience ${nonFollowers} non-followers, ${followers} followers`}>
        <circle cx="60" cy="60" r={radius} fill="none" stroke="var(--canvas-3)" strokeWidth="14" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="14"
          strokeDasharray={`${length} ${circumference - length}`}
          transform="rotate(-90 60 60)"
        />
        <text x="60" y="56" textAnchor="middle" className="ring-num">
          {nonFollowers}
        </text>
        <text x="60" y="72" textAnchor="middle" className="ring-caption">
          non-followers
        </text>
      </svg>
      <figcaption>
        <span><i className="swatch accent" /> Non-followers {nonFollowers}</span>
        <span><i className="swatch quiet" /> Followers {followers}</span>
      </figcaption>
    </figure>
  );
}

function FormatBars({ rows }: { rows: { label: string; share: string }[] }) {
  return (
    <ul className="format-bars">
      {rows.map((row) => (
        <li key={row.label}>
          <span>{row.label}</span>
          <span className="bar"><i style={{ width: `${shareNumber(row.share)}%` }} /></span>
          <b>{row.share}</b>
        </li>
      ))}
    </ul>
  );
}

function CostBars({ ads }: { ads: PerfAd[] }) {
  const costs = ads.map((ad) => costNumber(ad.costPerResult));
  const max = Math.max(1, ...costs.map((cost) => cost ?? 0));
  return (
    <ul className="format-bars">
      {ads.map((ad, index) => {
        const cost = costs[index];
        const label = ad.gloss || ad.name;
        return (
          <li key={`${ad.name}-${ad.spend}`}>
            <span>{label}</span>
            <span className="bar">{cost == null ? null : <i style={{ width: `${(cost / max) * 100}%` }} />}</span>
            <b>{ad.costPerResult || "—"}</b>
          </li>
        );
      })}
    </ul>
  );
}

function hasKhmer(value: string): boolean {
  return /[\u1780-\u17FF]/.test(value);
}

function FormatMark({ format }: { format: string }) {
  const kind = /reel/i.test(format) ? "reel" : /story/i.test(format) ? "story" : "photo";
  return (
    <span className="thumb-fallback" aria-hidden="true">
      {kind === "reel" ? (
        <svg viewBox="0 0 24 24"><path d="M9 7.5v9l7-4.5-7-4.5Z" /></svg>
      ) : kind === "story" ? (
        <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.7" /></svg>
      ) : (
        <svg viewBox="0 0 24 24"><rect x="5" y="6" width="14" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.7" /></svg>
      )}
    </span>
  );
}

function Thumb({ src, format }: { src: string; format: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <FormatMark format={format} />;
  return <img className="thumb" src={publicAsset(src)} alt="" width={48} height={48} onError={() => setFailed(true)} />;
}

function Identity({
  title,
  subtitle,
  format,
  thumbnailUrl,
  postUrl,
  postUrlLabel,
}: {
  title: string;
  subtitle: string;
  format: string;
  thumbnailUrl: string;
  postUrl: string;
  postUrlLabel: string;
}) {
  const href = safePostUrl(postUrl);
  const thumb = safeThumbnailUrl(thumbnailUrl);
  const label = postUrlLabel || "View post";
  const titleClass = hasKhmer(title) ? "km perf-name" : "perf-name";
  return (
    <div className="perf-identity">
      {href ? (
        <a className="thumb-link" href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
          <Thumb src={thumb} format={format} />
        </a>
      ) : (
        <Thumb src={thumb} format={format} />
      )}
      <div className="perf-copy">
        {href ? (
          <a className={titleClass} href={href} target="_blank" rel="noopener noreferrer">{title}</a>
        ) : (
          <span className={titleClass}>{title}</span>
        )}
        {subtitle ? <small className={hasKhmer(subtitle) ? "km" : undefined}>{subtitle}</small> : null}
        {href ? (
          <a className="pill external" href={href} target="_blank" rel="noopener noreferrer">
            {label} <span aria-hidden="true">↗</span>
          </a>
        ) : null}
      </div>
    </div>
  );
}

function PostTable({ posts }: { posts: PerfPost[] }) {
  if (posts.length === 0) return <p className="quiet">No posts in this window.</p>;
  return (
    <div className="perf-table-wrap">
      <table className="perf-table">
        <thead>
          <tr>
            <th>Post</th>
            <th>Format</th>
            <th>Date</th>
            <th>Views</th>
            <th>Viewers</th>
            <th>Interactions</th>
            <th>Reach</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((post, index) => (
            <tr key={`${post.title}-${post.date}-${index}`}>
              <td>
                <Identity title={post.title} subtitle={post.subtitle} format={post.format} thumbnailUrl={post.thumbnailUrl} postUrl={post.postUrl} postUrlLabel={post.postUrlLabel} />
              </td>
              <td><span className="pill">{post.format}</span></td>
              <td>{post.date}</td>
              <td>
                {post.views}
                {post.note && /ads|views|under/.test(post.note) ? <small>{post.note}</small> : null}
              </td>
              <td>{post.viewers}</td>
              <td>{post.interactions}</td>
              <td>
                <span className={post.distribution === "Organic" ? "pill" : "pill paid"}>{post.distribution}</span>
                {post.note && !/ads|views|under/.test(post.note) ? <small>{post.note}</small> : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AdTable({ ads }: { ads: PerfAd[] }) {
  const showStarted = ads.some((ad) => ad.started);
  const showCost = ads.some((ad) => ad.costPerResult);
  return (
    <div className="perf-table-wrap">
      <table className="perf-table">
        <thead>
          <tr>
            <th>Ad</th>
            <th>Status</th>
            <th>Objective</th>
            {showStarted ? <th>Started</th> : null}
            <th>Spend</th>
            <th>Results</th>
            {showCost ? <th>Cost / result</th> : null}
            <th>Views</th>
            <th>Viewers</th>
          </tr>
        </thead>
        <tbody>
          {ads.map((ad, index) => (
            <tr key={`${ad.name}-${ad.started}-${ad.spend}-${index}`}>
              <td>
                <Identity title={ad.name} subtitle={ad.gloss} format={ad.objective} thumbnailUrl={ad.thumbnailUrl} postUrl={ad.postUrl} postUrlLabel={ad.postUrlLabel} />
              </td>
              <td><span className={`pill status-${ad.status.toLowerCase()}`}>{ad.status}</span></td>
              <td>{ad.objective}</td>
              {showStarted ? <td>{ad.started}</td> : null}
              <td>{ad.spend}</td>
              <td>{ad.results}</td>
              {showCost ? <td>{ad.costPerResult || "—"}</td> : null}
              <td>{ad.views}</td>
              <td>{ad.viewers}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PerformancePanel({ brand, initial }: { brand: BrandId; initial: PerfSnapshot }) {
  const [snapshot, setSnapshot] = useState(initial);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({
    page: initial.page,
    followers: initial.followers,
    window: initial.window,
    channel: initial.channel,
    synced: initial.synced,
    adNote: initial.adNote,
    views: initial.kpis[0]?.value ?? "",
    viewsDelta: initial.kpis[0]?.delta ?? "",
    takeaways: initial.takeaways.join("\n"),
    json: JSON.stringify(initial, null, 2),
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSnapshot(initial);
  }, [initial]);

  useEffect(() => {
    const load = () => {
      void apiFetch(`/api/performance?showroom=${brand}`)
        .then(async (response) => {
          if (!response.ok) return;
          const data = (await response.json()) as { snapshot?: PerfSnapshot };
          if (data.snapshot?.showroom === brand) setSnapshot(data.snapshot);
        })
        .catch(() => undefined);
    };
    window.addEventListener("lph-remote", load);
    return () => window.removeEventListener("lph-remote", load);
  }, [brand]);

  function openEditor() {
    setDraft({
      page: snapshot.page,
      followers: snapshot.followers,
      window: snapshot.window,
      channel: snapshot.channel,
      synced: snapshot.synced,
      adNote: snapshot.adNote,
      views: snapshot.kpis[0]?.value ?? "",
      viewsDelta: snapshot.kpis[0]?.delta ?? "",
      takeaways: snapshot.takeaways.join("\n"),
      json: JSON.stringify(snapshot, null, 2),
    });
    setError("");
    setEditing(true);
  }

  async function saveSnapshot(event: React.FormEvent) {
    event.preventDefault();
    const actorName = readEditorName();
    if (!actorName) {
      window.dispatchEvent(new Event("lph-edit-name"));
      setError("Add your name first.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      let next: PerfSnapshot;
      try {
        next = JSON.parse(draft.json) as PerfSnapshot;
      } catch {
        next = {
          ...snapshot,
          page: draft.page,
          followers: draft.followers,
          window: draft.window,
          channel: draft.channel,
          synced: draft.synced,
          adNote: draft.adNote,
          kpis: snapshot.kpis.map((kpi, index) => (index === 0 ? { ...kpi, value: draft.views, delta: draft.viewsDelta } : kpi)),
          takeaways: draft.takeaways.split("\n").map((line) => line.trim()).filter(Boolean),
        };
      }
      next = {
        ...next,
        showroom: brand,
        page: draft.page || next.page,
        followers: draft.followers || next.followers,
        window: draft.window || next.window,
        channel: draft.channel || next.channel,
        synced: draft.synced || next.synced,
        adNote: draft.adNote,
        takeaways: draft.takeaways.split("\n").map((line) => line.trim()).filter(Boolean).slice(0, 6),
      };
      if (next.kpis[0] && draft.views) next.kpis = next.kpis.map((kpi, index) => (index === 0 ? { ...kpi, value: draft.views, delta: draft.viewsDelta } : kpi));
      const response = await apiFetch("/api/performance", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ showroom: brand, actorName, snapshot: next }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string; snapshot?: PerfSnapshot };
      if (!response.ok || !data.snapshot) throw new Error(data.error || "Could not save that snapshot.");
      setSnapshot(data.snapshot);
      setEditing(false);
      noteLocalChange();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save that snapshot.");
    } finally {
      setSaving(false);
    }
  }

  const working = snapshot.posts.filter((post) => post.tone === "top");
  const weak = snapshot.posts.filter((post) => post.tone === "weak");
  const costAds = snapshot.ads.filter((ad) => costNumber(ad.costPerResult) != null || ad.costPerResult === "—");
  const showCosts = snapshot.showroom === "lph" && snapshot.ads.some((ad) => ad.costPerResult);

  return (
    <section className="performance" aria-label="Social and ad performance">
      <div className="page-head">
        <div>
          <h2>Social & Ad Performance</h2>
          <p className="lede">
            {snapshot.page} · {snapshot.followers} followers · {snapshot.window} · {snapshot.channel}
          </p>
        </div>
        <div className="head-actions">
          <span className="verified">{snapshot.synced}</span>
          <button type="button" className="btn" onClick={openEditor}>
            Update snapshot
          </button>
        </div>
      </div>
      {editing ? (
        <form className="panel" onSubmit={(event) => void saveSnapshot(event)}>
          <h3>Update {snapshot.page} performance</h3>
          <div className="split">
            <label>
              Page
              <input value={draft.page} onChange={(event) => setDraft({ ...draft, page: event.target.value })} required />
            </label>
            <label>
              Followers
              <input value={draft.followers} onChange={(event) => setDraft({ ...draft, followers: event.target.value })} />
            </label>
          </div>
          <div className="split">
            <label>
              Window
              <input value={draft.window} onChange={(event) => setDraft({ ...draft, window: event.target.value })} required />
            </label>
            <label>
              Channel
              <input value={draft.channel} onChange={(event) => setDraft({ ...draft, channel: event.target.value })} />
            </label>
          </div>
          <label>
            Sync label
            <input value={draft.synced} onChange={(event) => setDraft({ ...draft, synced: event.target.value })} required />
          </label>
          <div className="split">
            <label>
              First KPI value
              <input value={draft.views} onChange={(event) => setDraft({ ...draft, views: event.target.value })} />
            </label>
            <label>
              First KPI change
              <input value={draft.viewsDelta} onChange={(event) => setDraft({ ...draft, viewsDelta: event.target.value })} />
            </label>
          </div>
          <label>
            Ad note
            <input value={draft.adNote} onChange={(event) => setDraft({ ...draft, adNote: event.target.value })} />
          </label>
          <label>
            Takeaways, one per line
            <textarea rows={4} value={draft.takeaways} onChange={(event) => setDraft({ ...draft, takeaways: event.target.value })} />
          </label>
          <label>
            Full snapshot JSON
            <textarea rows={10} value={draft.json} onChange={(event) => setDraft({ ...draft, json: event.target.value })} />
          </label>
          {error ? <p className="form-error">{error}</p> : null}
          <div className="head-actions">
            <button className="btn primary" type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save snapshot"}
            </button>
            <button className="btn" type="button" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </form>
      ) : null}
      <div className="metric-grid">
        {snapshot.kpis.map((kpi) => (
          <article key={kpi.label} className="metric-card perf-kpi">
            <p>{kpi.label}</p>
            <div className="perf-value">
              <strong>{kpi.value}</strong>
              {kpi.delta ? <span className={deltaClass(kpi.delta)}>{kpi.delta}</span> : null}
            </div>
            {kpi.sub ? <small>{kpi.sub}</small> : null}
          </article>
        ))}
      </div>
      {snapshot.extras.length > 0 ? (
        <div className="extra-row">
          {snapshot.extras.map((extra) => (
            <article key={extra.label} className="extra-card">
              <p>{extra.label}</p>
              <div className="perf-value">
                <strong>{extra.value}</strong>
                {extra.delta ? <span className={deltaClass(extra.delta)}>{extra.delta}</span> : null}
              </div>
              {extra.sub ? <small>{extra.sub}</small> : null}
            </article>
          ))}
        </div>
      ) : null}
      <div className="perf-split">
        <section className="panel">
          <h3>Audience</h3>
          <Ring nonFollowers={snapshot.audience.nonFollowers} followers={snapshot.audience.followers} />
        </section>
        {snapshot.formats.length > 0 ? (
          <section className="panel">
            <h3>Format breakdown</h3>
            <p className="quiet">Share of views</p>
            <FormatBars rows={snapshot.formats} />
          </section>
        ) : (
          <section className="panel">
            <h3>Engagement & weekly cadence</h3>
            {snapshot.interactions.followers ? (
              <ul className="format-bars">
                <li>
                  <span>Followers</span>
                  <span className="bar"><i style={{ width: `${(Number(snapshot.interactions.followers) / (Number(snapshot.interactions.followers) + Number(snapshot.interactions.nonFollowers) || 1)) * 100}%` }} /></span>
                  <b>{snapshot.interactions.followers}</b>
                </li>
                <li>
                  <span>Non-followers</span>
                  <span className="bar"><i style={{ width: `${(Number(snapshot.interactions.nonFollowers) / (Number(snapshot.interactions.followers) + Number(snapshot.interactions.nonFollowers) || 1)) * 100}%` }} /></span>
                  <b>{snapshot.interactions.nonFollowers}</b>
                </li>
              </ul>
            ) : null}
            {snapshot.cadence ? (
              <div className="cadence">
                <p><b>{snapshot.cadence.pieces}</b> · {snapshot.cadence.period}</p>
                <p>{snapshot.cadence.mix}</p>
                <p>{snapshot.cadence.result}</p>
              </div>
            ) : null}
          </section>
        )}
      </div>
      {showCosts ? (
        <section className="panel">
          <h3>Ad cost per conversation</h3>
          <CostBars ads={costAds} />
        </section>
      ) : null}
      <section className="panel">
        <h3>Recent posts</h3>
        <div className="post-groups">
          <div>
            <h4>What&apos;s working</h4>
            <PostTable posts={working} />
          </div>
          <div>
            <h4>What&apos;s not</h4>
            <PostTable posts={weak} />
          </div>
        </div>
      </section>
      <section className="panel">
        <h3>Ad performance</h3>
        {snapshot.adNote ? <p className="quiet">{snapshot.adNote}</p> : null}
        <AdTable ads={snapshot.ads} />
      </section>
      <section className="panel takeaways">
        <h3>Key takeaways</h3>
        <ul>
          {snapshot.takeaways.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>
    </section>
  );
}
