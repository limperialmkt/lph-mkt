"use client";

import { useState } from "react";
import { driveImages } from "../lib/drive";
import {
  calendarDate,
  formatGroup,
  isMultiProduct,
  monthCells,
  productCount,
  productLines,
  ROLE_SLOTS,
  shortDay,
  STATUSES,
  visibleSlots,
  weekdayLabels,
  type Post,
  type Status,
  type TeamMember,
} from "../lib/model";

const SHORT: Record<string, string> = { Facebook: "FB", Instagram: "IG", TikTok: "TT", Telegram: "TG" };

function DriveThumb({ thumb, alternate }: { thumb: string; alternate: string }) {
  const [src, setSrc] = useState(thumb);
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <img
      className="post-photo"
      alt=""
      src={src}
      onError={() => {
        if (src !== alternate) setSrc(alternate);
        else setFailed(true);
      }}
    />
  );
}

function PostThumb({ post }: { post: Post }) {
  if (post.photoUpdatedAt) {
    return (
      <img
        className="post-photo"
        alt=""
        src={`/api/posts/${encodeURIComponent(post.id)}/photo?v=${encodeURIComponent(post.photoUpdatedAt)}`}
      />
    );
  }
  const drive = driveImages(post.imageLinks)[0];
  if (!drive) return null;
  return <DriveThumb thumb={drive.thumb} alternate={drive.alternate} />;
}

function labelFor(post: Post): string {
  return post.title.trim() || productLines(post.productName)[0] || post.pillar || post.theme || "Post";
}

export function PostBadges({ post }: { post: Pick<Post, "productName" | "boost" | "boostObjective"> }) {
  const count = productCount(post.productName);
  const multi = isMultiProduct(post);
  if (!multi && !post.boost) return null;
  const objective = post.boost && post.boostObjective && post.boostObjective !== "None (organic)" ? post.boostObjective : "";
  return (
    <span className="badges">
      {multi && post.boost ? <span className="badge boost">{count} products · Boost</span> : null}
      {multi && !post.boost ? <span className="badge multi">{count} {count === 1 ? "product" : "products"}</span> : null}
      {post.boost ? <span className="badge boost">Boost candidate</span> : null}
      {objective ? <span className="badge objective">{objective}</span> : null}
    </span>
  );
}

function peopleOn(post: Post, members: TeamMember[]) {
  const people: { id: string; name: string; roles: string[] }[] = [];
  for (const slot of visibleSlots(post.format)) {
    const id = post.roles[slot];
    const member = members.find((item) => item.id === id);
    if (!member) continue;
    const word = ROLE_SLOTS.find((item) => item.id === slot)?.label ?? slot;
    const short = word === "Edit/Design" ? "Edit" : word === "Product input" ? "Product" : word === "Talent/Presenter" ? "Talent" : word;
    const found = people.find((person) => person.id === id);
    if (found) found.roles.push(short);
    else people.push({ id, name: member.name, roles: [short] });
  }
  if (post.boost && post.boostMemberId) {
    const member = members.find((item) => item.id === post.boostMemberId);
    if (member) {
      const found = people.find((person) => person.id === member.id);
      if (found) found.roles.push("Boost");
      else people.push({ id: member.id, name: member.name, roles: ["Boost"] });
    }
  }
  return people;
}

function OwnerNames({ post, members, tap = false }: { post: Post; members: TeamMember[]; tap?: boolean }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const people = peopleOn(post, members);
  if (people.length === 0) return null;
  return (
    <span className="owners">
      {people.map((person) => {
        const title = `${person.roles.join(", ")}: ${person.name}`;
        const body = (
          <>
            <em>{person.roles.join(", ")}</em> {person.name}
          </>
        );
        if (!tap) {
          return (
            <span key={person.id} className="owner-chip" title={title}>
              {body}
            </span>
          );
        }
        return (
          <button
            key={person.id}
            type="button"
            className={openId === person.id ? "owner-chip open" : "owner-chip"}
            title={title}
            onClick={(event) => {
              event.stopPropagation();
              setOpenId(openId === person.id ? null : person.id);
            }}
          >
            {body}
          </button>
        );
      })}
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
                  <span>{labelFor(post)}</span>
                  <PostBadges post={post} />
                  <small>
                    {formatGroup(post.format)}
                    {post.platforms.length ? ` · ${post.platforms.map((platform) => SHORT[platform] ?? platform).join(" ")}` : ""}
                  </small>
                  <OwnerNames post={post} members={members} tap />
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PostList({ posts, members, onOpen, onStatus }: { posts: Post[]; members: TeamMember[]; onOpen: (post: Post) => void; onStatus: (post: Post, status: Status) => void }) {
  if (posts.length === 0) return <p className="empty-copy">No posts match these filters.</p>;
  return (
    <div className="table-wrap">
      <table className="post-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Post</th>
            <th>Format</th>
            <th>Pillar</th>
            <th>Platforms</th>
            <th>Team</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((post) => (
            <tr key={post.id}>
              <td className="date-cell">{calendarDate(post.postDate)}</td>
              <td>
                <button type="button" className="post-link" onClick={() => onOpen(post)}>
                  <PostThumb post={post} />
                  <span>
                    <strong>{labelFor(post)}</strong>
                    <PostBadges post={post} />
                    <small>{post.theme}</small>
                  </span>
                </button>
              </td>
              <td>{post.format || formatGroup(post.format)}</td>
              <td>{post.pillar || "—"}</td>
              <td>{post.platforms.join(", ") || "—"}</td>
              <td>
                <OwnerNames post={post} members={members} />
              </td>
              <td>
                <StatusSelect status={post.status} onChange={(status) => onStatus(post, status)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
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
                  <PostThumb post={post} />
                  <strong>{labelFor(post)}</strong>
                  <PostBadges post={post} />
                  <small>
                    {new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(post.postDate + "T00:00:00Z"))} · {formatGroup(post.format)}
                  </small>
                  <OwnerNames post={post} members={members} />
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
