"use client";

import { useEffect, useState } from "react";
import { PhotoField } from "./photo-field";
import { statusClass } from "./month-views";
import {
  captionBundle,
  checklistDoneCount,
  defaultRoles,
  displayPostTime,
  isLegacyAssignee,
  isVideoFormat,
  calendarDate,
  matchProducts,
  memberInitials,
  PLATFORMS,
  productLines,
  ROLE_SLOTS,
  roleChoices,
  STATUSES,
  type CatalogLists,
  type CatalogTerm,
  type Post,
  type PostInput,
  type Product,
  type RoleAssignments,
  type RoleSlot,
  type Status,
  type TeamMember,
} from "../lib/model";

function ago(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const minutes = Math.round((Date.now() - then) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 21) return `${days}d ago`;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(new Date(iso));
}

function sameRoles(left: RoleAssignments, right: RoleAssignments): boolean {
  return ROLE_SLOTS.every((slot) => left[slot.id] === right[slot.id]);
}

function TermSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: CatalogTerm[];
  onChange: (value: string) => void;
}) {
  const extra = value && !options.some((option) => option.label === value) ? [value] : [];
  return (
    <label>
      {label}
      <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">Choose</option>
        {extra.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
        {options.map((option) => (
          <option key={option.id} value={option.label}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function PostDrawer({
  post,
  creating,
  products,
  lists,
  members,
  draft,
  dirty,
  conflict,
  saving,
  mobile,
  onDraft,
  onClose,
  onSave,
  onStatus,
  onRole,
  onChecklist,
  onComment,
  onDelete,
  onReload,
  actorName,
  pendingPhotos,
  photoOrder,
  onPendingPhotos,
  onPhotoOrder,
  onPhoto,
}: {
  post: Post | null;
  creating: boolean;
  products: Product[];
  lists: CatalogLists;
  members: TeamMember[];
  draft: PostInput;
  dirty: boolean;
  conflict: boolean;
  saving: boolean;
  mobile: boolean;
  onDraft: (next: PostInput) => void;
  onClose: () => void;
  onSave: () => void;
  onStatus: (status: Status) => void;
  onRole: (slot: RoleSlot, memberId: string) => void;
  onChecklist: (slot: RoleSlot, done: boolean) => void;
  onComment: (body: string) => void;
  onDelete: () => void;
  onReload: () => void;
  actorName: string;
  pendingPhotos: File[];
  photoOrder: string[];
  onPendingPhotos: (files: File[]) => void;
  onPhotoOrder: (order: string[]) => void;
  onPhoto: (change?: { imageLinks?: string; removedLinkId?: string }) => void;
}) {
  const [copied, setCopied] = useState(false);
  const [comment, setComment] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [tab, setTab] = useState<"details" | "team" | "caption">("details");
  const matched = matchProducts(draft.productName, products);
  const bundle = captionBundle(draft.captionKhmer, draft.hashtags);
  const progress = checklistDoneCount({
    format: draft.format,
    roles: draft.roles,
    checklist: post?.checklist ?? {},
    boost: draft.boost,
  });
  const captionOwner = members.find((member) => member.id === draft.roles.content)?.name ?? "";

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function copyCaption() {
    if (!bundle) return;
    try {
      await navigator.clipboard.writeText(bundle);
    } catch {
      const area = document.createElement("textarea");
      area.value = bundle;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  const detailsFields = (
    <>
      <section className="detail-card">
        <div className="section-head">
          <h3>Details</h3>
          <small>Tap any field to change it</small>
        </div>
        <div className="detail-grid">
          <label>
            Date
            <input type="date" value={draft.postDate} onChange={(event) => onDraft({ ...draft, postDate: event.target.value })} />
          </label>
          <label>
            Post time
            <input
              value={draft.postTime}
              placeholder={displayPostTime({ postTime: "", designDirection: draft.designDirection }) || "Add a time"}
              onChange={(event) => onDraft({ ...draft, postTime: event.target.value })}
            />
          </label>
          <TermSelect label="Format" value={draft.format} options={lists.formats} onChange={(format) => {
            const roles = creating && sameRoles(draft.roles, defaultRoles(draft.format, members)) ? defaultRoles(format, members) : draft.roles;
            onDraft({ ...draft, format, roles });
          }} />
          <TermSelect label="Theme" value={draft.theme} options={lists.themes} onChange={(theme) => onDraft({ ...draft, theme })} />
          <TermSelect label="Pillar" value={draft.pillar} options={lists.pillars} onChange={(pillar) => onDraft({ ...draft, pillar })} />
        </div>
        <div>
          <p className="field-label">Platforms</p>
          <div className="chips">
            {PLATFORMS.map((platform) => {
              const on = draft.platforms.includes(platform);
              return (
                <button
                  key={platform}
                  type="button"
                  className={on ? "chip on" : "chip"}
                  aria-pressed={on}
                  onClick={() => {
                    const platforms = on ? draft.platforms.filter((item) => item !== platform) : [...draft.platforms, platform];
                    onDraft({ ...draft, platforms });
                  }}
                >
                  {platform}
                </button>
              );
            })}
          </div>
        </div>
        <div className="boost-toggle">
          <label className="checkline">
            <input
              type="checkbox"
              checked={draft.boost}
              onChange={(event) => {
                const boost = event.target.checked;
                const vakhim = members.find((member) => member.name === "Vakhim")?.id ?? "";
                const roles = { ...draft.roles };
                if (boost && !roles.boost && vakhim) roles.boost = vakhim;
                if (!boost) roles.boost = "";
                onDraft({
                  ...draft,
                  boost,
                  roles,
                  boostObjective: boost
                    ? draft.boostObjective && draft.boostObjective !== "None (organic)"
                      ? draft.boostObjective
                      : "Messaging conversations"
                    : "None (organic)",
                });
              }}
            />
            Boost candidate
          </label>
        </div>
        {draft.boost ? (
          <label>
            Boost objective
            <select
              aria-label="Boost objective"
              value={draft.boostObjective === "Video views" ? "Video views" : "Messaging conversations"}
              onChange={(event) => onDraft({ ...draft, boostObjective: event.target.value })}
            >
              <option value="Messaging conversations">Messaging conversations</option>
              <option value="Video views">Video views</option>
            </select>
          </label>
        ) : null}
      </section>
    </>
  );

  const teamChecklist = (
      <section className="detail-card">
        <div className="section-head">
          <h3>Team checklist</h3>
          <small>{progress.done} of {progress.total} done</small>
        </div>
        <ul className="checklist">
          {ROLE_SLOTS.filter((slot) => !slot.videoOnly || isVideoFormat(draft.format)).map((slot) => {
            const assigned = draft.roles[slot.id];
            const person = members.find((member) => member.id === assigned);
            const legacy = isLegacyAssignee(slot.id, members, assigned);
            const done = Boolean(post?.checklist[slot.id]);
            return (
              <li key={slot.id}>
                <label className="checkline">
                  <input
                    type="checkbox"
                    checked={done}
                    disabled={creating || !assigned}
                    onChange={(event) => onChecklist(slot.id, event.target.checked)}
                  />
                  <span>
                    {slot.label}
                    {slot.optional ? <em> optional</em> : null}
                  </span>
                </label>
                <select
                  aria-label={slot.label}
                  value={assigned}
                  onChange={(event) => onRole(slot.id, event.target.value)}
                >
                  <option value="">{slot.optional ? "None" : "Unassigned"}</option>
                  {roleChoices(slot.id, members, assigned).map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name}{legacy && member.id === assigned ? " (legacy)" : ""}
                    </option>
                  ))}
                </select>
                <span className={done ? "check-state done" : "check-state"}>{done ? "Done" : "Not started"}</span>
                {person ? <i className="avatar">{memberInitials(person.name)}</i> : <i className="avatar quiet-avatar" />}
              </li>
            );
          })}
        </ul>
      </section>
  );

  const photoProducts = (
      <section className="detail-card">
        <PhotoField
          postId={creating ? null : post?.id ?? null}
          photoUpdatedAt={post?.photoUpdatedAt ?? ""}
          photoOrder={creating ? photoOrder : post?.photoOrder ?? photoOrder}
          imageLinks={draft.imageLinks}
          pending={pendingPhotos}
          actorName={actorName}
          alt={productLines(draft.productName)[0] || draft.theme || "Post photo"}
          onPending={onPendingPhotos}
          onChanged={onPhoto}
          onLinks={(imageLinks) => onDraft({ ...draft, imageLinks })}
          onOrder={onPhotoOrder}
        />
        <label>
          Product names
          <textarea rows={3} value={draft.productName} onChange={(event) => onDraft({ ...draft, productName: event.target.value })} />
        </label>
        {products.length > 0 ? (
          <label>
            Add from shortlist
            <select
              value=""
              onChange={(event) => {
                const product = products.find((item) => item.id === event.target.value);
                if (!product) return;
                const names = productLines(draft.productName);
                const nextName = names.includes(product.name) ? draft.productName : [...names, product.name].join("\n");
                const nextImages = product.imageUrl && !draft.imageLinks.includes(product.imageUrl)
                  ? [draft.imageLinks, product.imageUrl].filter(Boolean).join("\n")
                  : draft.imageLinks;
                onDraft({ ...draft, productName: nextName, imageLinks: nextImages });
              }}
            >
              <option value="">Choose a product</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.role === "Backup" ? "Backup · " : ""}
                  {product.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {matched.map((product) => (
          <article key={product.id} className="product-card">
            <header>
              <h3>{product.name}</h3>
              {product.role === "Backup" ? <span>Backup</span> : null}
            </header>
            {[product.maker, product.className].filter(Boolean).length > 0 ? (
              <p>{[product.maker, product.className].filter(Boolean).join(" · ")}</p>
            ) : null}
            {product.notes ? <p>{product.notes}</p> : null}
          </article>
        ))}
      </section>
  );

  const caption = (
    <>
      <section className="detail-card">
        <h3>Tone note</h3>
        <textarea aria-label="Tone note" value={draft.toneNote} rows={3} onChange={(event) => onDraft({ ...draft, toneNote: event.target.value })} />
      </section>
      <section className="detail-card">
        <h3>Creative brief</h3>
        <textarea value={draft.designDirection} rows={5} onChange={(event) => onDraft({ ...draft, designDirection: event.target.value })} />
      </section>
      <section className="detail-card">
        <div className="section-head">
          <h3>Caption</h3>
          <button type="button" className="btn" onClick={copyCaption} disabled={!bundle}>
            {copied ? "Copied" : "Copy caption"}
          </button>
        </div>
        {captionOwner ? <p className="quiet">Written by {captionOwner}</p> : <p className="quiet">No caption yet. The Khmer caption will appear here once it is written.</p>}
        <textarea className="km" lang="km" rows={6} value={draft.captionKhmer} aria-label="Khmer caption" onChange={(event) => onDraft({ ...draft, captionKhmer: event.target.value })} />
        <h3>English gist</h3>
        <textarea rows={4} value={draft.captionEnglish} aria-label="English gist" onChange={(event) => onDraft({ ...draft, captionEnglish: event.target.value })} />
        <h3>Hashtags</h3>
        <textarea rows={2} value={draft.hashtags} aria-label="Hashtags" onChange={(event) => onDraft({ ...draft, hashtags: event.target.value })} />
      </section>
      {!creating && post ? (
        <section className="detail-card">
          <h3>Comments</h3>
          {post.comments.length === 0 ? <p className="quiet">No comments yet.</p> : null}
          <ul className="thread">
            {post.comments.map((item) => (
              <li key={item.id}>
                <strong>{item.authorName}</strong>
                <time>{ago(item.createdAt)}</time>
                <p className="km" lang="km">{item.body}</p>
              </li>
            ))}
          </ul>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!comment.trim()) return;
              onComment(comment);
              setComment("");
            }}
          >
            <label>
              Add a comment
              <textarea value={comment} rows={2} onChange={(event) => setComment(event.target.value)} />
            </label>
            <button type="submit" className="btn">Comment</button>
          </form>
        </section>
      ) : null}
      {!creating && post && post.activity.length > 0 ? (
        <section className="detail-card">
          <h3>Activity</h3>
          <ul className="activity">
            {post.activity.map((item) => (
              <li key={item.id}>
                <span>{item.summary}</span>
                <time>{ago(item.createdAt)}</time>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {!creating ? (
        <div className="danger-zone">
          {confirmDelete ? (
            <>
              <p>Delete this post? Comments on it go with it.</p>
              <button type="button" className="btn danger" onClick={onDelete} disabled={saving}>Delete post</button>
              <button type="button" className="btn quiet" onClick={() => setConfirmDelete(false)}>Cancel</button>
            </>
          ) : (
            <button type="button" className="btn quiet" onClick={() => setConfirmDelete(true)}>Delete post</button>
          )}
        </div>
      ) : null}
    </>
  );

  return (
    <div className={mobile ? "backdrop mobile-detail" : "backdrop"} onMouseDown={onClose}>
      <aside className={mobile ? "drawer mobile" : "drawer"} role="dialog" aria-modal="true" aria-label={creating ? "New post" : "Post"} onMouseDown={(event) => event.stopPropagation()}>
        <div className="drawer-top">
          <button type="button" className="btn quiet" onClick={onClose}>Close</button>
          {!mobile ? (
            <button type="button" className="btn primary" onClick={onSave} disabled={saving || (!dirty && !creating)}>
              {saving ? "Saving…" : "Save changes"}
            </button>
          ) : null}
        </div>
        <p className="eyebrow">{creating ? "New post" : `${calendarDate(draft.postDate)} · ${draft.theme || "Post"}`}</p>
        <label className="title-field">
          Title
          <input value={draft.title} aria-label="Title" onChange={(event) => onDraft({ ...draft, title: event.target.value })} />
        </label>
        <div className="marks">
          {draft.boost ? <span className="mark boost">Boost candidate</span> : null}
          {draft.boost && draft.boostObjective && draft.boostObjective !== "None (organic)" ? <span className="mark">{draft.boostObjective}</span> : null}
        </div>
        <div className="status-pills segment" role="group" aria-label="Status">
          {STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              className={draft.status === status ? `status-pill on ${statusClass(status)}` : `status-pill ${statusClass(status)}`}
              onClick={() => onStatus(status)}
            >
              {status}
            </button>
          ))}
        </div>
        {conflict ? (
          <p className="banner">
            Someone else saved this post. <button type="button" onClick={onReload}>Load their version</button>
          </p>
        ) : null}
        {mobile ? (
          <div className="detail-tabs" role="tablist">
            {([
              ["details", "Details"],
              ["team", `Team · ${progress.done}/${progress.total}`],
              ["caption", "Caption"],
            ] as const).map(([id, label]) => (
              <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>
                {label}
              </button>
            ))}
          </div>
        ) : null}
        {mobile && tab === "caption" ? caption : null}
        {mobile && tab === "team" ? teamChecklist : null}
        {mobile && tab === "details" ? (
          <>
            {detailsFields}
            {photoProducts}
          </>
        ) : null}
        {!mobile ? (
          <>
            {detailsFields}
            {teamChecklist}
            {photoProducts}
            {caption}
          </>
        ) : null}
        {mobile ? (
          <div className="sticky-save">
            <button type="button" className="btn" onClick={onClose}>Close</button>
            <button type="button" className="btn primary" onClick={onSave} disabled={saving || (!dirty && !creating)}>
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
