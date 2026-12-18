"use client";

import { useEffect, useState } from "react";
import { driveImages } from "../lib/drive";
import { DriveFigures } from "./drive-figure";
import { PhotoField } from "./photo-field";
import { PostBadges } from "./month-views";
import {
  BOOST_OBJECTIVES,
  calendarDate,
  captionBundle,
  defaultRoles,
  isVideoFormat,
  matchProducts,
  PLATFORMS,
  productLines,
  ROLE_SLOTS,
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
  onDraft,
  onClose,
  onSave,
  onStatus,
  onRole,
  onComment,
  onDelete,
  onReload,
  actorName,
  pendingPhoto,
  onPendingPhoto,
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
  onDraft: (next: PostInput) => void;
  onClose: () => void;
  onSave: () => void;
  onStatus: (status: Status) => void;
  onRole: (slot: RoleSlot, memberId: string) => void;
  onComment: (body: string) => void;
  onDelete: () => void;
  onReload: () => void;
  actorName: string;
  pendingPhoto: File | null;
  onPendingPhoto: (file: File | null) => void;
  onPhoto: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [comment, setComment] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const matched = matchProducts(draft.productName, products);
  const gallery = draft.imageLinks || matched.map((item) => item.imageUrl).filter(Boolean).join("\n");
  const bundle = captionBundle(draft.captionKhmer, draft.hashtags);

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

  return (
    <div className="backdrop" onMouseDown={onClose}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={creating ? "New post" : "Post"} onMouseDown={(event) => event.stopPropagation()}>
        <div className="drawer-top">
          <button type="button" className="btn quiet" onClick={onClose}>
            Close
          </button>
          {dirty ? (
            <button type="button" className="btn primary" onClick={onSave} disabled={saving}>
              {saving ? "Saving…" : "Save changes"}
            </button>
          ) : null}
        </div>
        <p className="display date-line">{creating ? "New post" : calendarDate(draft.postDate)}</p>
        <label className="title-field">
          Title
          <input
            value={draft.title}
            aria-label="Title"
            placeholder="Post title"
            onChange={(event) => onDraft({ ...draft, title: event.target.value })}
          />
        </label>
        <p className="theme-line">{draft.theme || "No theme yet"}</p>
        <PostBadges post={draft} />
        <div className="split">
          <label>
            Status
            <select value={draft.status} onChange={(event) => onStatus(event.target.value as Status)}>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          <label className="boost-toggle">
            <span>Boost candidate</span>
            <input
              type="checkbox"
              checked={draft.boost}
              onChange={(event) => {
                const boost = event.target.checked;
                const vakhim = members.find((member) => member.name === "Vakhim")?.id ?? "";
                onDraft({
                  ...draft,
                  boost,
                  boostObjective: boost
                    ? draft.boostObjective && draft.boostObjective !== "None (organic)"
                      ? draft.boostObjective
                      : "Messaging conversations"
                    : "None (organic)",
                  boostMemberId: boost ? draft.boostMemberId || vakhim : "",
                });
              }}
            />
          </label>
        </div>
        {draft.boost ? (
          <div className="split">
            <label>
              Boost objective
              <select
                aria-label="Boost objective"
                value={BOOST_OBJECTIVES.includes(draft.boostObjective as (typeof BOOST_OBJECTIVES)[number]) ? draft.boostObjective : "Messaging conversations"}
                onChange={(event) => onDraft({ ...draft, boostObjective: event.target.value })}
              >
                {BOOST_OBJECTIVES.map((objective) => (
                  <option key={objective} value={objective}>
                    {objective}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Boost owner
              <select
                aria-label="Boost owner"
                value={members.some((member) => member.id === draft.boostMemberId) ? draft.boostMemberId : ""}
                onChange={(event) => onDraft({ ...draft, boostMemberId: event.target.value })}
              >
                <option value="">Unassigned</option>
                {members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        ) : null}
        <div className="roles">
          {ROLE_SLOTS.filter((slot) => !slot.videoOnly || isVideoFormat(draft.format)).map((slot) => (
            <label key={slot.id}>
              <span>
                {slot.label}
                {slot.optional ? <em> optional</em> : null}
              </span>
              <select
                aria-label={slot.label}
                value={members.some((member) => member.id === draft.roles[slot.id]) ? draft.roles[slot.id] : ""}
                onChange={(event) => onRole(slot.id, event.target.value)}
              >
                <option value="">{slot.optional ? "None" : "Unassigned"}</option>
                {members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        {conflict ? (
          <p className="banner">
            Someone else saved this post. <button type="button" onClick={onReload}>Load their version</button>
          </p>
        ) : null}

        {matched.length === 0 && !draft.productName ? <p className="quiet">No product on this post.</p> : null}
        {productLines(draft.productName).length > 0 && matched.length === 0 ? (
          <p className="product-name">{draft.productName}</p>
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

        <PhotoField
          postId={creating ? null : post?.id ?? null}
          photoUpdatedAt={post?.photoUpdatedAt ?? ""}
          pending={pendingPhoto}
          actorName={actorName}
          alt={productLines(draft.productName)[0] || draft.theme || "Product photo"}
          onPending={onPendingPhoto}
          onChanged={onPhoto}
        />
        {driveImages(gallery).length > 0 ? (
          <DriveFigures raw={gallery} alt={productLines(draft.productName)[0] || draft.theme || "Post image"} />
        ) : null}

        <dl className="meta">
          <div>
            <dt>Platforms</dt>
            <dd>{draft.platforms.join(", ") || "—"}</dd>
          </div>
          <div>
            <dt>Format</dt>
            <dd>{draft.format || "—"}</dd>
          </div>
          <div>
            <dt>Pillar</dt>
            <dd>{draft.pillar || "—"}</dd>
          </div>
        </dl>

        <section>
          <h3>Tone note</h3>
          <textarea
            aria-label="Tone note"
            value={draft.toneNote}
            rows={3}
            onChange={(event) => onDraft({ ...draft, toneNote: event.target.value })}
          />
        </section>

        <section>
          <h3>Creative brief</h3>
          <textarea
            aria-label="Creative brief"
            value={draft.designDirection}
            rows={4}
            onChange={(event) => onDraft({ ...draft, designDirection: event.target.value })}
          />
        </section>

        <section>
          <div className="section-head">
            <h3>Caption</h3>
            <button type="button" className="btn" onClick={copyCaption} disabled={!bundle}>
              {copied ? "Copied" : "Copy caption"}
            </button>
          </div>
          <textarea
            className="km"
            lang="km"
            rows={6}
            value={draft.captionKhmer}
            aria-label="Khmer caption"
            onChange={(event) => onDraft({ ...draft, captionKhmer: event.target.value })}
          />
          <h3>English gist</h3>
          <textarea
            rows={4}
            value={draft.captionEnglish}
            aria-label="English gist"
            onChange={(event) => onDraft({ ...draft, captionEnglish: event.target.value })}
          />
          <h3>Hashtags</h3>
          <textarea
            rows={2}
            value={draft.hashtags}
            aria-label="Hashtags"
            onChange={(event) => onDraft({ ...draft, hashtags: event.target.value })}
          />
          <p className="quiet">Copy includes the Khmer caption and the hashtags, ready to paste.</p>
        </section>

        <details className="edit-block">
          <summary>Edit date, platforms, and product</summary>
          <label>
            Date
            <input type="date" value={draft.postDate} onChange={(event) => onDraft({ ...draft, postDate: event.target.value })} />
          </label>
          <TermSelect
            label="Theme"
            value={draft.theme}
            options={lists.themes}
            onChange={(theme) => onDraft({ ...draft, theme })}
          />
          <TermSelect
            label="Content pillar"
            value={draft.pillar}
            options={lists.pillars}
            onChange={(pillar) => onDraft({ ...draft, pillar })}
          />
          <TermSelect
            label="Format"
            value={draft.format}
            options={lists.formats}
            onChange={(format) => {
              const roles = creating && sameRoles(draft.roles, defaultRoles(draft.format, members)) ? defaultRoles(format, members) : draft.roles;
              onDraft({ ...draft, format, roles });
            }}
          />
          <fieldset>
            <legend>Platforms</legend>
            <div className="checks">
              {PLATFORMS.map((platform) => (
                <label key={platform}>
                  <input
                    type="checkbox"
                    checked={draft.platforms.includes(platform)}
                    onChange={(event) => {
                      const platforms = event.target.checked
                        ? [...draft.platforms, platform]
                        : draft.platforms.filter((item) => item !== platform);
                      onDraft({ ...draft, platforms });
                    }}
                  />
                  {platform}
                </label>
              ))}
            </div>
          </fieldset>
          <label>
            Product name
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
                  const nextImages = draft.imageLinks.includes(product.imageUrl)
                    ? draft.imageLinks
                    : [draft.imageLinks, product.imageUrl].filter(Boolean).join("\n");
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
          <label>
            Image link
            <textarea
              rows={3}
              value={draft.imageLinks}
              placeholder="Optional. Paste a Google Drive or image URL."
              onChange={(event) => onDraft({ ...draft, imageLinks: event.target.value })}
            />
          </label>
        </details>

        {!creating && post ? (
          <section>
            <h3>Comments</h3>
            {post.comments.length === 0 ? <p className="quiet">No comments yet.</p> : null}
            <ul className="thread">
              {post.comments.map((item) => (
                <li key={item.id}>
                  <strong>{item.authorName}</strong>
                  <time>{ago(item.createdAt)}</time>
                  <p className="km" lang="km">
                    {item.body}
                  </p>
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
              <button type="submit" className="btn">
                Comment
              </button>
            </form>
          </section>
        ) : null}

        {!creating && post && post.activity.length > 0 ? (
          <section>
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
                <button type="button" className="btn danger" onClick={onDelete} disabled={saving}>
                  Delete post
                </button>
                <button type="button" className="btn quiet" onClick={() => setConfirmDelete(false)}>
                  Cancel
                </button>
              </>
            ) : (
              <button type="button" className="btn quiet" onClick={() => setConfirmDelete(true)}>
                Delete post
              </button>
            )}
          </div>
        ) : null}
      </aside>
    </div>
  );
}
