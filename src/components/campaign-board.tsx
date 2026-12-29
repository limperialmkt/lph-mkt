"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  campaignDuration,
  campaignName,
  campaignProducts,
  emptyTheme,
  linkedPostsForCampaign,
  type Post,
  type ThemeWeek,
} from "../lib/model";
import { labelFor, PostThumb } from "./month-views";

export function CampaignBoard({
  themes,
  posts,
  year,
  admin,
  mobile,
  onOpenPost,
  onFilterCampaign,
  onSaveThemes,
}: {
  themes: ThemeWeek[];
  posts: Post[];
  year: number;
  admin: boolean;
  mobile: boolean;
  onOpenPost: (post: Post) => void;
  onFilterCampaign: (theme: ThemeWeek | null) => void;
  onSaveThemes: (themes: ThemeWeek[]) => Promise<void>;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<ThemeWeek | null>(null);
  const [saving, setSaving] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const open = themes.find((theme) => theme.id === openId) ?? null;
  const linked = useMemo(() => (open ? linkedPostsForCampaign(open, posts, themes) : []), [open, posts, themes]);
  const products = open ? campaignProducts(open, posts) : [];

  function startEdit(theme: ThemeWeek) {
    setDraft({ ...theme, products: [...theme.products] });
    setEditing(true);
  }

  async function saveDraft() {
    if (!draft) return;
    setSaving(true);
    try {
      const next = themes.map((theme) => (theme.id === draft.id ? draft : theme));
      if (!themes.some((theme) => theme.id === draft.id)) next.push(draft);
      await onSaveThemes(next);
      setEditing(false);
      setOpenId(draft.id);
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    if (openId && cardRef.current) cardRef.current.scrollTop = 0;
  }, [openId, editing]);

  if (themes.length === 0 && !admin) return null;

  return (
    <div className={mobile ? "campaigns mobile" : "campaigns"}>
      <div className="campaign-row">
        {themes.map((theme) => {
          const count = linkedPostsForCampaign(theme, posts, themes).length;
          return (
            <button key={theme.id} type="button" className="campaign-card" onClick={() => { setOpenId(theme.id); setEditing(false); }}>
              <small>{campaignDuration(theme, year)}</small>
              <strong>{campaignName(theme)}</strong>
              <span>{theme.summary || "See details"}</span>
              <em>{count === 1 ? "1 post" : `${count} posts`}</em>
              <b>See details ›</b>
            </button>
          );
        })}
        {admin ? (
          <button
            type="button"
            className="campaign-card add"
            onClick={() => {
              const theme = emptyTheme({ id: `th-${crypto.randomUUID()}`, label: "New campaign" });
              setDraft(theme);
              setEditing(true);
              setOpenId(theme.id);
            }}
          >
            + Add campaign card
          </button>
        ) : null}
      </div>

      {open || editing ? (
        <div className={mobile ? "campaign-sheet" : "campaign-detail"} role="dialog" aria-label="Campaign details">
          <div className="campaign-detail-card" ref={cardRef}>
            <div className="section-head">
              <p className="eyebrow">Campaign details</p>
              <button type="button" className="btn quiet" onClick={() => { setOpenId(null); setEditing(false); setDraft(null); }}>
                Close
              </button>
            </div>
            {editing && draft ? (
              <form
                className="campaign-edit"
                onSubmit={(event) => {
                  event.preventDefault();
                  void saveDraft();
                }}
              >
                <label>
                  Label
                  <input value={draft.label} onChange={(event) => setDraft({ ...draft, label: event.target.value })} />
                </label>
                <label>
                  Summary
                  <textarea rows={3} value={draft.summary} onChange={(event) => setDraft({ ...draft, summary: event.target.value })} />
                </label>
                <label>
                  Message behind the campaign
                  <textarea rows={3} value={draft.message} onChange={(event) => setDraft({ ...draft, message: event.target.value })} />
                </label>
                <label>
                  Offer
                  <textarea rows={2} value={draft.offer} onChange={(event) => setDraft({ ...draft, offer: event.target.value })} />
                </label>
                <div className="split">
                  <label>
                    Start
                    <input type="date" value={draft.startDate} onChange={(event) => setDraft({ ...draft, startDate: event.target.value })} />
                  </label>
                  <label>
                    End
                    <input type="date" value={draft.endDate} onChange={(event) => setDraft({ ...draft, endDate: event.target.value })} />
                  </label>
                </div>
                <div className="head-actions">
                  <button type="submit" className="btn primary" disabled={saving}>{saving ? "Saving…" : "Save card"}</button>
                  <button type="button" className="btn" onClick={() => { setEditing(false); setDraft(null); }}>Cancel</button>
                </div>
              </form>
            ) : open ? (
              <>
                <h2>{campaignName(open)}</h2>
                {campaignDuration(open, year) ? <p className="campaign-duration">{campaignDuration(open, year)}</p> : null}
                <div className="campaign-layout">
                  <div>
                    {open.message ? (
                      <section>
                        <h3>Message behind the campaign</h3>
                        <p>{open.message}</p>
                      </section>
                    ) : null}
                    {open.summary ? (
                      <section>
                        <h3>Summary</h3>
                        <p>{open.summary}</p>
                      </section>
                    ) : null}
                    {open.offer || products.length > 0 ? (
                      <section>
                        <h3>Products and offer</h3>
                        {products.length > 0 ? (
                          <ul className="campaign-products">
                            {products.map((name) => (
                              <li key={name}>{name}</li>
                            ))}
                          </ul>
                        ) : null}
                        {open.offer ? <p className="campaign-offer">{open.offer}</p> : null}
                      </section>
                    ) : null}
                  </div>
                  {linked.length > 0 ? (
                    <section>
                      <h3>Posts in this campaign</h3>
                      <ul className="campaign-posts">
                        {linked.map((post) => (
                          <li key={post.id}>
                            <button type="button" onClick={() => onOpenPost(post)}>
                              <PostThumb post={post} />
                              <span>
                                <small>{(() => { const date = new Date(`${post.postDate}T00:00:00Z`); const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "UTC" }).format(date); const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(date); return `${weekday}, ${day}`; })()}</small>
                                <strong>{labelFor(post)}</strong>
                              </span>
                              <em>{post.format}</em>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </section>
                  ) : null}
                </div>
                <div className="campaign-actions">
                  {admin ? (
                    <button type="button" className="btn" onClick={() => startEdit(open)}>
                      Edit card
                    </button>
                  ) : null}
                  <button type="button" className="btn primary" onClick={() => { onFilterCampaign(open); setOpenId(null); }}>
                    Show only this campaign
                  </button>
                  <button type="button" className="btn quiet" onClick={() => setOpenId(null)}>
                    Close
                  </button>
                </div>
              </>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
