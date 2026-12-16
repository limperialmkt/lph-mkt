"use client";

import {
  assignedMemberIds,
  formatGroup,
  initialsByMember,
  longDate,
  monthCells,
  productLines,
  shortDay,
  STATUSES,
  weekdayLabels,
  type Post,
  type Status,
  type TeamMember,
} from "../lib/model";

const SHORT: Record<string, string> = { Facebook: "FB", Instagram: "IG", TikTok: "TT", Telegram: "TG" };

function labelFor(post: Post): string {
  return productLines(post.productName)[0] || post.pillar || post.theme || "Post";
}

function OwnerMarks({ post, members }: { post: Post; members: TeamMember[] }) {
  const marks = initialsByMember(members);
  const ids = assignedMemberIds(post.roles, post.format).filter((id) => marks.has(id));
  if (ids.length === 0) return null;
  const names = ids.map((id) => members.find((member) => member.id === id)?.name).filter(Boolean).join(", ");
  return (
    <span className="initials" title={names}>
      {ids.map((id) => (
        <span key={id}>{marks.get(id)}</span>
      ))}
    </span>
  );
}

export function MonthGrid({
  year,
  month,
  posts,
  members,
  onOpen,
  onCreate,
}: {
  year: number;
  month: number;
  posts: Post[];
  members: TeamMember[];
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
                  <OwnerMarks post={post} members={members} />
                </button>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PostList({ posts, members, onOpen, onStatus }: { posts: Post[]; members: TeamMember[]; onOpen: (post: Post) => void; onStatus: (post: Post, status: Status) => void }) {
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
                </small>
                <OwnerMarks post={post} members={members} />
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
  members,
  onOpen,
  onStatus,
}: {
  posts: Post[];
  members: TeamMember[];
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
                  <OwnerMarks post={post} members={members} />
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
