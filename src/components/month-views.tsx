"use client";

import { useEffect, useState } from "react";
import { galleryImages } from "../lib/drive";
import { loadGalleryThumb } from "../lib/store";
import {
  calendarDate,
  displayPostTime,
  formatGroup,
  monthCells,
  productLines,
  shortDay,
  shortPostTime,
  STATUSES,
  weekdayLabels,
  type Post,
  type Status,
} from "../lib/model";

export function PostThumb({ post }: { post: Post }) {
  const [failed, setFailed] = useState(false);
  const [photo, setPhoto] = useState("");
  useEffect(() => {
    let cancelled = false;
    setFailed(false);
    void loadGalleryThumb(post).then((url) => {
      if (!cancelled) setPhoto(url);
    });
    return () => {
      cancelled = true;
    };
  }, [post.id, post.photoUpdatedAt, post.imageLinks, post.photoOrder, post.uploadedPhotoIds]);
  if (photo && !failed) {
    return <img className="post-photo" alt="" src={photo} onError={() => setFailed(true)} />;
  }
  const image = galleryImages(post.imageLinks)[0];
  if (!photo && image && !failed) {
    return <img className="post-photo" alt="" src={image.thumb} onError={() => setFailed(true)} />;
  }
  return <span className="post-photo placeholder" aria-hidden="true" />;
}

export function statusClass(status: Status): string {
  if (status === "Posted") return "status-posted";
  if (status === "Approved") return "status-approved";
  if (status === "Designing / Editing") return "status-editing";
  return "status-planned";
}

export function PostMarks({ post }: { post: Pick<Post, "boost"> }) {
  if (!post.boost) return null;
  return (
    <div className="marks">
      <span className="mark boost">Boost</span>
    </div>
  );
}

export function labelFor(post: Post): string {
  return post.title || productLines(post.productName)[0] || post.pillar || post.theme || "Post";
}

function CellMeta({ post }: { post: Post }) {
  const time = shortPostTime(post);
  return (
    <small>
      <span className="event-format">{formatGroup(post.format)}</span>
      {time ? <span className="event-time">{time}</span> : null}
    </small>
  );
}

export function MonthGrid({
  year,
  month,
  posts,
  onOpen,
  onCreate,
  compact = false,
  selectedDay = "",
  onSelectDay,
}: {
  year: number;
  month: number;
  posts: Post[];
  onOpen: (post: Post) => void;
  onCreate: (iso: string) => void;
  compact?: boolean;
  selectedDay?: string;
  onSelectDay?: (iso: string) => void;
}) {
  const byDay = new Map<string, Post[]>();
  for (const post of posts) {
    const list = byDay.get(post.postDate) ?? [];
    list.push(post);
    byDay.set(post.postDate, list);
  }
  return (
    <div className={compact ? "calendar compact" : "calendar"}>
      <div className="dows">
        {weekdayLabels().map((day) => (
          <div key={day}>{compact ? day.slice(0, 3).toUpperCase() : day}</div>
        ))}
      </div>
      <div className="days">
        {monthCells(year, month).map((cell) => {
          const dayPosts = byDay.get(cell.iso) ?? [];
          const selected = selectedDay === cell.iso;
          return (
            <div key={cell.iso} className={`${cell.inMonth ? "day" : "day outside"}${selected ? " selected" : ""}`}>
              <button
                type="button"
                className="day-num"
                disabled={!cell.inMonth}
                onClick={() => {
                  if (compact && onSelectDay) onSelectDay(cell.iso);
                  else onCreate(cell.iso);
                }}
              >
                {shortDay(cell.iso)}
              </button>
              {compact ? (
                dayPosts.length > 0 ? <span className="day-dots" aria-hidden="true">{dayPosts.slice(0, 3).map((post) => <i key={post.id} />)}</span> : null
              ) : (
                dayPosts.map((post) => (
                  <div
                    key={post.id}
                    role="button"
                    tabIndex={0}
                    className={post.pillar.includes("Commemoration") ? "event quiet" : "event"}
                    onClick={() => onOpen(post)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        onOpen(post);
                      }
                    }}
                  >
                    <PostThumb post={post} />
                    <span className="event-title">{labelFor(post)}</span>
                    <CellMeta post={post} />
                    <div className="cell-tags">
                      <span className={`status-pill ${statusClass(post.status)}`}><i />{post.status}</span>
                      {post.boost ? <span className="mark boost">Boost</span> : null}
                    </div>
                  </div>
                ))
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AgendaList({
  posts,
  onOpen,
}: {
  posts: Post[];
  onOpen: (post: Post) => void;
}) {
  if (posts.length === 0) return <p className="empty-copy">No upcoming posts match these filters.</p>;
  return (
    <div className="agenda">
      {posts.map((post) => (
        <button key={post.id} type="button" className="agenda-card" onClick={() => onOpen(post)}>
          <span className="agenda-thumb"><PostThumb post={post} /></span>
          <span className="agenda-copy">
            <small>
              {calendarDate(post.postDate)}
              {displayPostTime(post) ? ` · ${shortPostTime(post)}` : ""}
            </small>
            <strong>{labelFor(post)}</strong>
            <span className="cell-tags">
              <span className="format-label">{formatGroup(post.format)}</span>
              <span className={`status-pill ${statusClass(post.status)}`}>{post.status}</span>
              {post.boost ? <span className="mark boost">Boost</span> : null}
            </span>
          </span>
        </button>
      ))}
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
          <h3>{calendarDate(date)}</h3>
          {items.map((post) => (
            <article key={post.id}>
              <button type="button" className="list-main" onClick={() => onOpen(post)}>
                <PostThumb post={post} />
                <strong>{labelFor(post)}</strong>
                <PostMarks post={post} />
                <span>{post.theme}</span>
                <small>
                  {formatGroup(post.format)}
                  {displayPostTime(post) ? ` · ${shortPostTime(post)}` : ""}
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
                  <PostThumb post={post} />
                  <strong>{labelFor(post)}</strong>
                  <PostMarks post={post} />
                  <small>
                    {new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(post.postDate + "T00:00:00Z"))} · {formatGroup(post.format)}
                    {displayPostTime(post) ? ` · ${shortPostTime(post)}` : ""}
                  </small>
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
