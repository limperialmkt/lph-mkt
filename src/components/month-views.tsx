"use client";

import {
  formatGroup,
  longDate,
  monthCells,
  productLines,
  shortDay,
  STATUSES,
  weekdayLabels,
  type Post,
  type Status,
} from "../lib/model";

const SHORT: Record<string, string> = { Facebook: "FB", Instagram: "IG", TikTok: "TT", Telegram: "TG" };

function labelFor(post: Post): string {
  return productLines(post.productName)[0] || post.pillar || post.theme || "Post";
}

export function MonthGrid({
  year,
  month,
  posts,
  onOpen,
  onCreate,
}: {
  year: number;
  month: number;
  posts: Post[];
  onOpen: (post: Post) => void;
  onCreate: (iso: string) => void;
}) {
  const byDay = new Map<string, Post[]>();
  for (const post of posts) {
    const list = byDay.get(post.postDate) ?? [];
    list.push(post);
    byDay.set(post.postDate, list);
  }
  return (
    <div className="calendar">
      <div className="dows">
        {weekdayLabels().map((day) => (
          <div key={day}>{day}</div>
        ))}
      </div>
      <div className="days">
        {monthCells(year, month).map((cell) => {
          const dayPosts = byDay.get(cell.iso) ?? [];
          return (
            <div key={cell.iso} className={cell.inMonth ? "day" : "day outside"}>
              <button type="button" className="day-num" disabled={!cell.inMonth} onClick={() => onCreate(cell.iso)}>
                {shortDay(cell.iso)}
              </button>
              {dayPosts.map((post) => (
                <button
                  key={post.id}
                  type="button"
                  className={post.pillar.includes("Commemoration") ? "event quiet" : "event"}
                  onClick={() => onOpen(post)}
                >
                  <span>{labelFor(post)}</span>
                  <small>
                    {formatGroup(post.format)}
                    {post.platforms.length ? ` · ${post.platforms.map((platform) => SHORT[platform] ?? platform).join(" ")}` : ""}
                  </small>
                </button>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PostList({ posts, onOpen, onStatus }: { posts: Post[]; onOpen: (post: Post) => void; onStatus: (post: Post, status: Status) => void }) {
  const groups = new Map<string, Post[]>();
  for (const post of posts) {
    const list = groups.get(post.postDate) ?? [];
    list.push(post);
    groups.set(post.postDate, list);
  }
  if (posts.length === 0) return <p className="empty-copy">No posts match these filters.</p>;
  return (
    <div className="list">
      {[...groups.entries()].map(([date, items]) => (
        <section key={date}>
          <h3>{longDate(date)}</h3>
          {items.map((post) => (
            <article key={post.id}>
              <button type="button" className="list-main" onClick={() => onOpen(post)}>
                <strong>{labelFor(post)}</strong>
                <span>{post.theme}</span>
                <small>
                  {post.pillar} · {formatGroup(post.format)} · {post.platforms.join(", ") || "No platform"}
                  {post.ownerName ? ` · ${post.ownerName}` : ""}
                </small>
              </button>
              <StatusSelect status={post.status} onChange={(status) => onStatus(post, status)} />
            </article>
          ))}
        </section>
      ))}
    </div>
  );
}

export function StatusBoard({
  posts,
  onOpen,
  onStatus,
}: {
  posts: Post[];
  onOpen: (post: Post) => void;
  onStatus: (post: Post, status: Status) => void;
}) {
  return (
    <div className="board">
      {STATUSES.map((status) => {
        const items = posts.filter((post) => post.status === status);
        return (
          <section key={status}>
            <header>
              <h3>{status}</h3>
              <span>{items.length}</span>
            </header>
            {items.length === 0 ? <p className="quiet">Nothing here</p> : null}
            {items.map((post) => (
              <article key={post.id}>
                <button type="button" onClick={() => onOpen(post)}>
                  <strong>{labelFor(post)}</strong>
                  <small>
                    {new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(post.postDate + "T00:00:00Z"))} · {formatGroup(post.format)}
                  </small>
                  {post.ownerName ? <em>{post.ownerName}</em> : null}
                </button>
                <StatusSelect status={post.status} onChange={(next) => onStatus(post, next)} />
              </article>
            ))}
          </section>
        );
      })}
    </div>
  );
}

function StatusSelect({ status, onChange }: { status: Status; onChange: (status: Status) => void }) {
  return (
    <label className="status-select">
      <span className="sr">Status</span>
      <select value={status} onChange={(event) => onChange(event.target.value as Status)} data-status={status}>
        {STATUSES.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
    </label>
  );
}
