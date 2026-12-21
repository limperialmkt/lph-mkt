"use client";

import { useEffect, useState } from "react";
import { driveImages } from "../lib/drive";
import { loadPhotoUrl } from "../lib/store";
import {
  calendarDate,
  formatGroup,
  monthCells,
  postBadge,
  januaryCaptionCredit,
  productLines,
  recommendedPostTime,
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

function PostThumb({ post }: { post: Post }) {
  const [failed, setFailed] = useState(false);
  const [photo, setPhoto] = useState("");
  useEffect(() => {
    let cancelled = false;
    if (!post.photoUpdatedAt) {
      setPhoto("");
      return;
    }
    void loadPhotoUrl(post.id).then((url) => {
      if (!cancelled) setPhoto(url);
    });
    return () => {
      cancelled = true;
    };
  }, [post.id, post.photoUpdatedAt]);
  if (post.photoUpdatedAt && photo) {
    return <img className="post-photo" alt="" src={photo} />;
  }
  const image = driveImages(post.imageLinks)[0];
  if (!image || failed) return null;
  return <img className="post-photo" alt="" src={image.thumb} onError={() => setFailed(true)} />;
}

export function PostMarks({ post }: { post: Pick<Post, "productName" | "boost" | "boostObjective"> }) {
  const badge = postBadge(post);
  if (!badge.label && !badge.objective) return null;
  return (
    <div className="marks">
      {post.boost ? <span className="mark boost">Boost candidate</span> : null}
      {badge.label ? <span className={post.boost ? "mark boost" : "mark"}>{badge.label}</span> : null}
      {badge.objective ? <span className="mark objective">{badge.objective}</span> : null}
    </div>
  );
}

function labelFor(post: Post): string {
  return post.title || productLines(post.productName)[0] || post.pillar || post.theme || "Post";
}

function peopleOn(post: Post, members: TeamMember[]) {
  const people: { id: string; name: string; roles: string[] }[] = [];
  for (const slot of visibleSlots(post.format)) {
    const id = post.roles[slot];
    const member = members.find((item) => item.id === id);
    if (!member) continue;
    const word = ROLE_SLOTS.find((item) => item.id === slot)?.label ?? slot;
    const short = word === "Product input" ? "Product" : word;
    const credit = slot === "content" ? januaryCaptionCredit(post, members) : "";
    const name = credit || member.name;
    const personId = credit ? "caption-credit" : id;
    const found = people.find((person) => person.id === personId);
    if (found) found.roles.push(short);
    else people.push({ id: personId, name, roles: [short] });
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
                  <PostMarks post={post} />
                  <small>
                    {formatGroup(post.format)}
                    {post.platforms.length ? ` · ${post.platforms.map((platform) => SHORT[platform] ?? platform).join(" ")}` : ""}
                    {recommendedPostTime(post.designDirection) ? ` · ${recommendedPostTime(post.designDirection)}` : ""}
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
                  {post.pillar} · {formatGroup(post.format)} · {post.platforms.join(", ") || "No platform"}
                  {recommendedPostTime(post.designDirection) ? ` · ${recommendedPostTime(post.designDirection)}` : ""}
                </small>
                <OwnerNames post={post} members={members} />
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
                  <PostThumb post={post} />
                  <strong>{labelFor(post)}</strong>
                  <PostMarks post={post} />
                  <small>
                    {new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(post.postDate + "T00:00:00Z"))} · {formatGroup(post.format)}
                    {recommendedPostTime(post.designDirection) ? ` · ${recommendedPostTime(post.designDirection)}` : ""}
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
