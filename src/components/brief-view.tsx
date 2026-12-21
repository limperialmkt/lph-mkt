"use client";

import { useEffect, useRef, useState } from "react";
import { apiFetch } from "../lib/client-api";
import { readEditorName } from "../lib/editor";
import { noteLocalChange } from "../lib/live";
import { goHome } from "../lib/paths";
import {
  BRIEF_CATEGORIES,
  badgeDate,
  briefShowroomLabel,
  phnomPenhDate,
  type BrandId,
  type BriefCategory,
  type BriefItem,
  type BriefShowroom,
  type MorningBrief,
} from "../lib/model";

const EMPTY_ITEM = {
  category: "competitors" as BriefCategory,
  title: "",
  summary: "",
  takeaway: "",
  showroom: "both" as BriefShowroom,
  publishedOn: "",
  sourceUrl: "",
  sourceLabel: "",
};

async function send(url: string, method: string, body?: unknown) {
  const response = await apiFetch(url, {
    method,
    headers: body === undefined ? undefined : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = (await response.json().catch(() => ({}))) as { error?: string; brief?: MorningBrief };
  if (response.status === 401) {
    goHome();
    throw new Error("Locked");
  }
  if (!response.ok) throw new Error(data.error || "Something went wrong.");
  if (method !== "GET") noteLocalChange();
  return data;
}

export function BriefView({
  brand,
  dates,
  initialDate,
  initial,
}: {
  brand: BrandId;
  dates: string[];
  initialDate: string;
  initial: MorningBrief | null;
}) {
  const [archive, setArchive] = useState(dates);
  const [date, setDate] = useState(initialDate);
  const [brief, setBrief] = useState<MorningBrief | null>(initial);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<BriefItem | null>(null);
  const [draft, setDraft] = useState(EMPTY_ITEM);
  const [adding, setAdding] = useState(false);
  const [note, setNote] = useState("");
  const [summaryDraft, setSummaryDraft] = useState(initial?.summary ?? "");
  const [queued, setQueued] = useState(false);
  const dateRef = useRef(date);
  dateRef.current = date;
  const busyRef = useRef(false);
  busyRef.current = Boolean(editing || adding || note.trim());

  async function openDate(next: string) {
    setDate(next);
    setEditing(null);
    setAdding(false);
    setError("");
    const url = new URL(window.location.href);
    url.searchParams.set("date", next);
    window.history.replaceState(null, "", url);
    const response = await apiFetch(`/api/morning-briefs/${next}`);
    if (response.status === 404) {
      setBrief(null);
      setSummaryDraft("");
      return;
    }
    if (response.status === 401) {
      goHome();
      return;
    }
    const data = (await response.json()) as { brief?: MorningBrief; error?: string };
    if (!response.ok || !data.brief) {
      setError(data.error || "Could not open that brief.");
      return;
    }
    setBrief(data.brief);
    setSummaryDraft(data.brief.summary);
  }

  async function saveItems(items: Omit<BriefItem, "id">[], summary = brief?.summary ?? "") {
    const actorName = readEditorName();
    if (!actorName) {
      window.dispatchEvent(new Event("lph-edit-name"));
      return;
    }
    const data = await send("/api/morning-briefs", "POST", { date, summary, items, actorName });
    if (data.brief) {
      setBrief(data.brief);
      setArchive((current) => (current.includes(date) ? current : [date, ...current].sort().reverse()));
    }
    setAdding(false);
    setEditing(null);
  }

  async function submitItem(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    try {
      const next = {
        category: draft.category,
        title: draft.title.trim(),
        summary: draft.summary.trim(),
        takeaway: draft.takeaway.trim(),
        showroom: draft.showroom,
        publishedOn: draft.publishedOn,
        sourceUrl: draft.sourceUrl.trim(),
        sourceLabel: draft.sourceLabel.trim(),
      };
      if (!next.title) {
        setError("Add a headline.");
        return;
      }
      const current = (brief?.items ?? []).map(({ id: _id, ...item }) => item);
      if (editing) {
        const index = brief?.items.findIndex((item) => item.id === editing.id) ?? -1;
        if (index >= 0) current[index] = next;
      } else {
        current.push(next);
      }
      await saveItems(current);
      setDraft(EMPTY_ITEM);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save that item.");
    }
  }

  async function removeItem(id: string) {
    setError("");
    try {
      const current = (brief?.items ?? []).filter((item) => item.id !== id).map(({ id: _id, ...item }) => item);
      await saveItems(current);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not remove that item.");
    }
  }

  async function addNote(event: React.FormEvent) {
    event.preventDefault();
    const actorName = readEditorName();
    if (!actorName) {
      window.dispatchEvent(new Event("lph-edit-name"));
      return;
    }
    setError("");
    try {
      await send(`/api/morning-briefs/${date}/notes`, "POST", { body: note, actorName });
      setNote("");
      await openDate(date);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not add that note.");
    }
  }

  useEffect(() => {
    const onRemote = () => {
      if (busyRef.current) setQueued(true);
      else void openDate(dateRef.current);
    };
    window.addEventListener("lph-remote", onRemote);
    return () => window.removeEventListener("lph-remote", onRemote);
  }, []);

  useEffect(() => {
    if (!queued || editing || adding || note.trim()) return;
    setQueued(false);
    void openDate(date);
  }, [queued, editing, adding, note, date]);

  const grouped = BRIEF_CATEGORIES.map((category) => ({
    ...category,
    items: (brief?.items ?? []).filter((item) => item.category === category.id),
  }));

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Morning Brief</h1>
          <p className="lede">Shared with the marketing team. The 8:00 AM update lands here.</p>
        </div>
        <label className="date-switch">
          Date
          <input type="date" value={date} onChange={(event) => void openDate(event.target.value)} />
        </label>
      </div>
      {archive.length > 0 ? (
        <div className="archive" aria-label="Brief archive">
          {archive.map((item) => (
            <button key={item} type="button" className={item === date ? "chip on" : "chip"} onClick={() => void openDate(item)}>
              {badgeDate(item)}
            </button>
          ))}
        </div>
      ) : null}
      {error ? <p className="banner">{error}</p> : null}
      {!brief || brief.items.length === 0 ? (
        <section className="panel placeholder">
          <p>Your daily 8:00 AM Morning Brief will appear here automatically — or add one manually.</p>
        </section>
      ) : null}
      <form
        className="panel"
        onSubmit={(event) => {
          event.preventDefault();
          const current = (brief?.items ?? []).map(({ id: _id, ...item }) => item);
          void saveItems(current, summaryDraft).catch((caught: unknown) => {
            setError(caught instanceof Error ? caught.message : "Could not save that brief.");
          });
        }}
      >
        <h2>{brief ? "Update this brief" : "Add today's brief"}</h2>
        <label>
          Summary
          <textarea rows={3} value={summaryDraft} maxLength={600} onChange={(event) => setSummaryDraft(event.target.value)} />
        </label>
        <button className="btn primary" type="submit">
          {brief ? "Save brief" : "Add brief"}
        </button>
      </form>
      {brief?.summary ? <p className="brief-lead">{brief.summary}</p> : null}
      {grouped.map((group) =>
        group.items.length === 0 ? null : (
          <section key={group.id} className="panel">
            <h2>{group.label}</h2>
            <div className="brief-items">
              {group.items.map((item) => (
                <article key={item.id}>
                  <header>
                    <h3>{item.title}</h3>
                    <div className="brief-meta">
                      <span className={`tag tag-${item.showroom}`}>{briefShowroomLabel(item.showroom)}</span>
                      {item.publishedOn ? <span className="verified">{badgeDate(item.publishedOn)}</span> : null}
                    </div>
                  </header>
                  {item.summary ? <p>{item.summary}</p> : null}
                  {item.takeaway ? <p className="takeaway">{item.takeaway}</p> : null}
                  <footer>
                    {item.sourceUrl ? (
                      <a href={item.sourceUrl} target="_blank" rel="noreferrer">
                        {item.sourceLabel || "Source"}
                      </a>
                    ) : (
                      <span />
                    )}
                    <span className="item-actions">
                      <button
                        type="button"
                        className="btn quiet"
                        onClick={() => {
                          setEditing(item);
                          setAdding(true);
                          setDraft({
                            category: item.category,
                            title: item.title,
                            summary: item.summary,
                            takeaway: item.takeaway,
                            showroom: item.showroom,
                            publishedOn: item.publishedOn,
                            sourceUrl: item.sourceUrl,
                            sourceLabel: item.sourceLabel,
                          });
                        }}
                      >
                        Edit
                      </button>
                      <button type="button" className="btn quiet" onClick={() => void removeItem(item.id)}>
                        Remove
                      </button>
                    </span>
                  </footer>
                </article>
              ))}
            </div>
          </section>
        ),
      )}
      {adding ? (
        <form className="panel item-form" onSubmit={(event) => void submitItem(event)}>
          <h2>{editing ? "Edit item" : "Add an item"}</h2>
          <label>
            Category
            <select value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value as BriefCategory })}>
              {BRIEF_CATEGORIES.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Headline
            <input value={draft.title} maxLength={200} onChange={(event) => setDraft({ ...draft, title: event.target.value })} required />
          </label>
          <label>
            Summary
            <textarea rows={3} value={draft.summary} maxLength={600} onChange={(event) => setDraft({ ...draft, summary: event.target.value })} />
          </label>
          <label>
            Takeaway
            <textarea rows={2} value={draft.takeaway} maxLength={600} onChange={(event) => setDraft({ ...draft, takeaway: event.target.value })} />
          </label>
          <div className="split">
            <label>
              Showroom
              <select value={draft.showroom} onChange={(event) => setDraft({ ...draft, showroom: event.target.value as BriefShowroom })}>
                <option value="both">Both</option>
                <option value="lpl">Limperial Luxury</option>
                <option value="lph">LP Home</option>
              </select>
            </label>
            <label>
              Verified publish date
              <input type="date" value={draft.publishedOn} onChange={(event) => setDraft({ ...draft, publishedOn: event.target.value })} />
            </label>
          </div>
          <div className="split">
            <label>
              Source link
              <input value={draft.sourceUrl} placeholder="https://" onChange={(event) => setDraft({ ...draft, sourceUrl: event.target.value })} />
            </label>
            <label>
              Source name
              <input value={draft.sourceLabel} onChange={(event) => setDraft({ ...draft, sourceLabel: event.target.value })} />
            </label>
          </div>
          <div className="head-actions">
            <button className="btn primary" type="submit">
              Save item
            </button>
            <button
              className="btn"
              type="button"
              onClick={() => {
                setAdding(false);
                setEditing(null);
                setDraft(EMPTY_ITEM);
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          className="btn"
          onClick={() => {
            setAdding(true);
            setEditing(null);
            setDraft({ ...EMPTY_ITEM, showroom: brand, publishedOn: date === phnomPenhDate() ? date : "" });
          }}
        >
          Add an item
        </button>
      )}
      {brief ? (
        <section className="panel">
          <h2>Notes</h2>
          {brief.notes.length === 0 ? <p className="quiet">No notes yet.</p> : null}
          <ul className="thread">
            {brief.notes.map((item) => (
              <li key={item.id}>
                <strong>{item.authorName}</strong>
                <p>{item.body}</p>
              </li>
            ))}
          </ul>
          <form onSubmit={(event) => void addNote(event)}>
            <label htmlFor="brief-note">Add a note</label>
            <textarea id="brief-note" rows={3} value={note} maxLength={2000} onChange={(event) => setNote(event.target.value)} />
            <button className="btn" type="submit">
              Add note
            </button>
          </form>
        </section>
      ) : null}
    </div>
  );
}
