"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MonthGrid, PostList, StatusBoard } from "./month-views";
import { PostDrawer } from "./post-drawer";
import {
  BRANDS,
  EMPTY_FILTERS,
  defaultRoles,
  emptyInput,
  filtersActive,
  postMatches,
  productLines,
  toInput,
  type BrandId,
  type CalendarPayload,
  type CatalogKind,
  type Filters,
  type Post,
  type PostInput,
  type RoleSlot,
  type Status,
} from "../lib/model";

const NAME_KEY = "content-calendar-editor";

const LIST_KINDS: { id: CatalogKind; title: string; singular: string }[] = [
  { id: "format", title: "Formats", singular: "format" },
  { id: "pillar", title: "Content pillars", singular: "pillar" },
  { id: "theme", title: "Themes", singular: "theme" },
];

function catalogChoices(terms: { label: string }[], extras: string[]): string[] {
  const labels = terms.map((term) => term.label);
  const seen = new Set(labels);
  return [...labels, ...extras.filter((item) => item && !seen.has(item))];
}

type View = "calendar" | "list" | "board";
type ImportSummary = {
  months: { id: string; title: string; posts: number; products: number; exists: boolean }[];
  warnings: string[];
  conflict?: boolean;
};

async function requestJson<T>(url: string, method: string, body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method,
    headers: body instanceof FormData ? undefined : { "content-type": "application/json" },
    body: body instanceof FormData ? body : body === undefined ? undefined : JSON.stringify(body),
  });
  const data = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (response.status === 401) {
    window.location.href = "/";
    throw new Error("Locked");
  }
  if (!response.ok) throw new Error(data.error || "Something went wrong.");
  return data;
}

export function CalendarApp({ initial }: { initial: CalendarPayload }) {
  const [payload, setPayload] = useState(initial);
  const [view, setView] = useState<View>("calendar");
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [name, setName] = useState("");
  const [nameOpen, setNameOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [openId, setOpenId] = useState<string | "new" | null>(null);
  const [draft, setDraft] = useState<PostInput | null>(null);
  const [baseline, setBaseline] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [syncedAt, setSyncedAt] = useState<Date | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadSummary, setUploadSummary] = useState<ImportSummary | null>(null);
  const [shortlistOpen, setShortlistOpen] = useState(false);
  const [teamOpen, setTeamOpen] = useState(false);
  const [listsOpen, setListsOpen] = useState(false);
  const [termWarning, setTermWarning] = useState<{ id: string; used: number; label: string } | null>(null);
  const [openedStamp, setOpenedStamp] = useState("");
  const dirty = draft !== null && JSON.stringify(draft) !== baseline;
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;
  const brand = payload.brand.id;

  useEffect(() => {
    const stored = localStorage.getItem(NAME_KEY) ?? "";
    setName(stored);
    setNameOpen(stored.trim() === "");
    setReady(true);
  }, []);

  const serverPost = openId && openId !== "new" ? payload.month?.posts.find((post) => post.id === openId) ?? null : null;

  useEffect(() => {
    if (!serverPost || dirtyRef.current) return;
    const next = toInput(serverPost);
    const serial = JSON.stringify(next);
    if (serial === baseline) return;
    setDraft(next);
    setBaseline(serial);
    setOpenedStamp(serverPost.updatedAt);
  }, [serverPost, baseline]);

  async function refresh(monthId?: string | null) {
    const id = monthId === undefined ? payload.month?.id : monthId || undefined;
    const data = await requestJson<CalendarPayload>(
      `/api/calendar?brand=${brand}${id ? `&month=${encodeURIComponent(id)}` : ""}`,
      "GET",
    );
    setPayload(data);
    setSyncedAt(new Date());
    return data;
  }

  useEffect(() => {
    const tick = () => {
      if (document.visibilityState !== "visible") return;
      void refresh().catch(() => undefined);
    };
    const timer = window.setInterval(tick, 12000);
    window.addEventListener("focus", tick);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", tick);
    };
    // Refresh the open brand on a timer. Month changes call refresh directly.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brand, payload.month?.id]);

  function requireName(): string | null {
    const trimmed = name.trim();
    if (trimmed) return trimmed;
    setNameOpen(true);
    return null;
  }

  function saveName(next: string) {
    const trimmed = next.replace(/\s+/g, " ").trim();
    if (!trimmed || trimmed.length > 60) return;
    localStorage.setItem(NAME_KEY, trimmed);
    setName(trimmed);
    setNameOpen(false);
  }

  function openPost(post: Post) {
    const next = toInput(post);
    setOpenId(post.id);
    setDraft(next);
    setBaseline(JSON.stringify(next));
    setOpenedStamp(post.updatedAt);
    setError("");
  }

  function openNew(iso?: string) {
    const month = payload.month;
    const fallback = month ? `${month.year}-${String(month.month).padStart(2, "0")}-01` : new Date().toISOString().slice(0, 10);
    const next = emptyInput(iso || fallback);
    next.roles = defaultRoles(next.format, payload.team ?? []);
    setOpenId("new");
    setDraft(next);
    setBaseline(JSON.stringify(next));
    setError("");
  }

  async function chooseMonth(id: string) {
    setFilters(EMPTY_FILTERS);
    setOpenId(null);
    const data = await refresh(id);
    const url = new URL(window.location.href);
    url.searchParams.set("month", id);
    window.history.replaceState(null, "", url);
    setPayload(data);
  }

  async function mutate(path: string, method: string, body: Record<string, unknown>) {
    const actorName = requireName();
    if (!actorName) throw new Error("Add your name first.");
    await requestJson(path, method, { ...body, brand, actorName });
  }

  async function saveDraft() {
    if (!draft) return;
    setSaving(true);
    setError("");
    const actorName = requireName();
    if (!actorName) {
      setSaving(false);
      return;
    }
    try {
      if (openId === "new") {
        const created = await requestJson<{ id: string }>("/api/posts", "POST", { ...draft, brand, actorName });
        const monthId = `${brand}-${draft.postDate.slice(0, 7)}`;
        const data = await refresh(monthId);
        const post = data.month?.posts.find((item) => item.id === created.id);
        if (post) openPost(post);
        else setOpenId(null);
      } else if (openId) {
        await mutate(`/api/posts/${openId}`, "PATCH", draft);
        const data = await refresh(payload.month?.id);
        const post = data.month?.posts.find((item) => item.id === openId);
        if (post) openPost(post);
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(post: Post, status: Status) {
    if (post.status === status) return;
    setError("");
    try {
      await mutate(`/api/posts/${post.id}`, "PATCH", { status });
      if (draft && openId === post.id) {
        const next = { ...draft, status };
        const base = JSON.parse(baseline) as PostInput;
        base.status = status;
        setDraft(next);
        setBaseline(JSON.stringify(base));
      }
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not update the status.");
    }
  }

  async function changeRole(slot: RoleSlot, memberId: string) {
    if (!draft) return;
    const previous = draft;
    const next = { ...draft, roles: { ...draft.roles, [slot]: memberId } };
    setDraft(next);
    if (openId === "new" || !openId) return;
    try {
      await mutate(`/api/posts/${openId}`, "PATCH", { roles: { [slot]: memberId } });
      const base = JSON.parse(baseline) as PostInput;
      base.roles = { ...base.roles, [slot]: memberId };
      setBaseline(JSON.stringify(base));
      await refresh();
    } catch (caught) {
      setDraft(previous);
      setError(caught instanceof Error ? caught.message : "Could not update the role.");
    }
  }

  async function addPerson(form: HTMLFormElement) {
    const field = new FormData(form).get("person");
    const person = typeof field === "string" ? field.trim() : "";
    if (!person) return;
    setError("");
    try {
      await mutate("/api/team", "POST", { name: person });
      form.reset();
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not add that person.");
    }
  }

  async function renamePerson(id: string, name: string) {
    const current = (payload.team ?? []).find((member) => member.id === id);
    if (!current || current.name === name.trim()) return;
    setError("");
    try {
      await mutate(`/api/team/${id}`, "PATCH", { name: name.trim() });
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not rename that person.");
    }
  }

  async function addTerm(kind: CatalogKind, form: HTMLFormElement) {
    const field = new FormData(form).get("label");
    const label = typeof field === "string" ? field.trim() : "";
    if (!label) return;
    setError("");
    try {
      await mutate("/api/terms", "POST", { kind, label });
      form.reset();
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not add that entry.");
    }
  }

  async function renameTerm(id: string, label: string, current: string) {
    const next = label.trim();
    if (!next || next === current) return;
    setError("");
    try {
      await mutate(`/api/terms/${id}`, "PATCH", { label: next });
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not rename that entry.");
    }
  }

  async function removeTerm(id: string, confirm = false) {
    const actorName = requireName();
    if (!actorName) return;
    setError("");
    try {
      const response = await fetch(`/api/terms/${id}`, {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ brand, actorName, confirm }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string; used?: number; label?: string };
      if (response.status === 401) {
        window.location.href = "/";
        return;
      }
      if (response.status === 409 && data.used && data.label) {
        setTermWarning({ id, used: data.used, label: data.label });
        return;
      }
      if (!response.ok) throw new Error(data.error || "Could not remove that entry.");
      setTermWarning(null);
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not remove that entry.");
    }
  }

  async function removePerson(id: string) {
    setError("");
    try {
      await mutate(`/api/team/${id}`, "DELETE", {});
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not remove that person.");
    }
  }

  async function addComment(body: string) {
    if (!openId || openId === "new") return;
    setError("");
    try {
      await mutate(`/api/posts/${openId}/comments`, "POST", { body });
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not add the comment.");
    }
  }

  async function removePost() {
    if (!openId || openId === "new") return;
    setSaving(true);
    try {
      await mutate(`/api/posts/${openId}`, "DELETE", {});
      setOpenId(null);
      setDraft(null);
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not delete the post.");
    } finally {
      setSaving(false);
    }
  }

  async function previewFile(file: File) {
    setUploadFile(file);
    setUploadSummary(null);
    setError("");
    const form = new FormData();
    form.set("brand", brand);
    form.set("mode", "preview");
    form.set("file", file);
    try {
      const summary = await requestJson<ImportSummary>("/api/import", "POST", form);
      setUploadSummary(summary);
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "Could not read that file.";
      if (message.toLowerCase().includes("already exists")) {
        setError(message);
      } else setError(message);
    }
  }

  async function commitImport(mode: "create" | "append" | "replace") {
    if (!uploadFile) return;
    setSaving(true);
    setError("");
    const form = new FormData();
    form.set("brand", brand);
    form.set("mode", mode);
    form.set("file", uploadFile);
    try {
      const summary = await requestJson<ImportSummary>("/api/import", "POST", form);
      const first = summary.months[0]?.id;
      setUploadOpen(false);
      setUploadFile(null);
      setUploadSummary(null);
      if (first) {
        const url = new URL(window.location.href);
        url.searchParams.set("month", first);
        window.history.replaceState(null, "", url);
        await refresh(first);
      } else await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not add that month.");
    } finally {
      setSaving(false);
    }
  }

  async function removeMonth() {
    if (!payload.month) return;
    setError("");
    try {
      await mutate(`/api/months/${payload.month.id}`, "DELETE", {});
      const url = new URL(window.location.href);
      url.searchParams.delete("month");
      window.history.replaceState(null, "", url);
      await refresh(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not remove that month.");
    }
  }

  async function lock() {
    await fetch("/api/session", { method: "DELETE" });
    window.location.href = "/";
  }

  const month = payload.month;
  const filtered = useMemo(() => (month ? month.posts.filter((post) => postMatches(post, filters)) : []), [month, filters]);
  const formats = catalogChoices(payload.lists.formats, month?.posts.map((post) => post.format) ?? []);
  const pillars = catalogChoices(payload.lists.pillars, month?.posts.map((post) => post.pillar) ?? []);
  const themes = catalogChoices(payload.lists.themes, month?.posts.map((post) => post.theme) ?? []);

  return (
    <div className="app">
      <div className="chrome">
        <header className="shell">
          <div className="shell-lead">
            <strong className="shell-name">LPH-Marketing</strong>
            <nav className="section-nav" aria-label="Sections">
              <a href={`/${brand}${month ? `?month=${encodeURIComponent(month.id)}` : ""}`} aria-current="page">
                Content Calendar
              </a>
            </nav>
          </div>
          <div className="shell-actions">
            <button type="button" className="btn shell-btn" onClick={() => setNameOpen(true)}>
              {name || "Your name"}
            </button>
            <button type="button" className="btn shell-btn" onClick={() => void lock()}>
              Lock
            </button>
          </div>
        </header>
        <div className="brand-root" data-brand={brand}>
          <nav className="showroom-tabs" aria-label="Showroom">
            {(Object.keys(BRANDS) as BrandId[]).map((id) => (
              <a key={id} href={`/${id}`} aria-current={id === brand ? "page" : undefined}>
                {BRANDS[id].tab}
              </a>
            ))}
          </nav>
        </div>
      </div>

      <div className="brand-root" data-brand={brand}>
      <div className="workspace">
        <div className="workspace-head">
          <div>
            <p className="eyebrow">{payload.brand.shortName}</p>
            <h1 className="display">{payload.brand.name}</h1>
          </div>
          <div className="head-actions">
            {month ? (
              <label className="month-pick">
                <span className="sr">Month</span>
                <select value={month.id} onChange={(event) => void chooseMonth(event.target.value)}>
                  {payload.months.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            <button type="button" className="btn" onClick={() => { setTeamOpen(true); setError(""); }}>
              Team
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setListsOpen(true);
                setTermWarning(null);
                setError("");
              }}
            >
              Lists
            </button>
            <button type="button" className="btn" onClick={() => openNew()}>
              Add post
            </button>
            <button type="button" className="btn primary" onClick={() => { setUploadOpen(true); setError(""); }}>
              Add month
            </button>
          </div>
        </div>

        {error ? <p className="banner">{error}</p> : null}

        {!month ? (
          <div className="empty-state">
            <h2 className="display">No months yet</h2>
            <p>Upload a spreadsheet with the same columns, or add a single post. Posts added here stay on {payload.brand.name}.</p>
            <div className="head-actions">
              <button type="button" className="btn primary" onClick={() => setUploadOpen(true)}>
                Add a month
              </button>
              <button type="button" className="btn" onClick={() => openNew()}>
                Add a post
              </button>
            </div>
          </div>
        ) : (
          <>
            {month.themes.length > 0 ? (
              <div className="weeks">
                {month.themes.map((theme) => (
                  <article key={theme.id}>
                    <h2>{theme.label}</h2>
                    <p>{theme.summary}</p>
                  </article>
                ))}
              </div>
            ) : null}

            <div className="toolbar">
              <div className="segment" role="group" aria-label="View">
                {(["calendar", "list", "board"] as View[]).map((item) => (
                  <button key={item} type="button" aria-pressed={view === item} onClick={() => setView(item)}>
                    {item === "calendar" ? "Month" : item === "list" ? "List" : "Board"}
                  </button>
                ))}
              </div>
              <p className="count">
                {filtersActive(filters) ? `${filtered.length} of ${month.posts.length}` : month.posts.length} posts
                {syncedAt ? <span> · synced</span> : null}
              </p>
              <div className="filters">
                <div className="chips" role="group" aria-label="Platform">
                  {["Facebook", "Instagram", "TikTok", "Telegram"].map((platform) => {
                    const on = filters.platforms.includes(platform);
                    return (
                      <button
                        key={platform}
                        type="button"
                        aria-pressed={on}
                        className={on ? "chip on" : "chip"}
                        onClick={() =>
                          setFilters({
                            ...filters,
                            platforms: on ? filters.platforms.filter((item) => item !== platform) : [...filters.platforms, platform],
                          })
                        }
                      >
                        {platform}
                      </button>
                    );
                  })}
                </div>
                <select value={filters.format} onChange={(event) => setFilters({ ...filters, format: event.target.value })} aria-label="Format">
                  <option value="">All formats</option>
                  {formats.map((format) => (
                    <option key={format} value={format}>
                      {format}
                    </option>
                  ))}
                </select>
                <select value={filters.pillar} onChange={(event) => setFilters({ ...filters, pillar: event.target.value })} aria-label="Content pillar">
                  <option value="">All pillars</option>
                  {pillars.map((pillar) => (
                    <option key={pillar} value={pillar}>
                      {pillar}
                    </option>
                  ))}
                </select>
                <select value={filters.theme} onChange={(event) => setFilters({ ...filters, theme: event.target.value })} aria-label="Theme">
                  <option value="">All themes</option>
                  {themes.map((theme) => (
                    <option key={theme} value={theme}>
                      {theme}
                    </option>
                  ))}
                </select>
                <select value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })} aria-label="Status">
                  <option value="">All statuses</option>
                  {["Planned", "Designing", "Ready for review", "Approved", "Posted"].map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
                <select value={filters.person} onChange={(event) => setFilters({ ...filters, person: event.target.value })} aria-label="Person">
                  <option value="">By person</option>
                  {(payload.team ?? []).map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name}
                    </option>
                  ))}
                </select>
                <input
                  value={filters.search}
                  placeholder="Search product name"
                  aria-label="Search product name"
                  onChange={(event) => setFilters({ ...filters, search: event.target.value })}
                />
                {filtersActive(filters) ? (
                  <button type="button" className="btn quiet" onClick={() => setFilters(EMPTY_FILTERS)}>
                    Clear
                  </button>
                ) : null}
              </div>
            </div>

            {view === "calendar" ? (
              <MonthGrid year={month.year} month={month.month} posts={filtered} members={payload.team ?? []} onOpen={openPost} onCreate={openNew} />
            ) : null}
            {view === "list" ? <PostList posts={filtered} members={payload.team ?? []} onOpen={openPost} onStatus={(post, status) => void changeStatus(post, status)} /> : null}
            {view === "board" ? <StatusBoard posts={filtered} members={payload.team ?? []} onOpen={openPost} onStatus={(post, status) => void changeStatus(post, status)} /> : null}
            {filtersActive(filters) && filtered.length === 0 ? <p className="empty-copy">No posts match these filters.</p> : null}

            <div className="foot-row">
              {month.notes.length > 0 ? (
                <details className="notes">
                  <summary>Planning notes</summary>
                  <ul>
                    {month.notes.map((note) => (
                      <li key={note.id}>{note.body}</li>
                    ))}
                  </ul>
                </details>
              ) : <span />}
              <div className="head-actions">
                {month.products.length > 0 ? (
                  <button type="button" className="btn quiet" onClick={() => setShortlistOpen(true)}>
                    Shortlist ({month.products.length})
                  </button>
                ) : null}
                {month.posts.length === 0 ? (
                  <button type="button" className="btn quiet" onClick={() => void removeMonth()}>
                    Remove empty month
                  </button>
                ) : null}
              </div>
            </div>
          </>
        )}
      </div>

      {draft && (openId === "new" || serverPost) ? (
        <PostDrawer
          post={serverPost}
          creating={openId === "new"}
          products={month?.products ?? []}
          lists={payload.lists}
          members={payload.team ?? []}
          draft={draft}
          dirty={dirty}
          conflict={Boolean(serverPost && dirty && openedStamp && serverPost.updatedAt !== openedStamp)}
          saving={saving}
          onDraft={setDraft}
          onClose={() => { setOpenId(null); setDraft(null); }}
          onSave={() => void saveDraft()}
          onStatus={(status) => {
            if (openId === "new") setDraft({ ...draft, status });
            else if (serverPost) void changeStatus(serverPost, status);
          }}
          onRole={(slot, memberId) => void changeRole(slot, memberId)}
          onComment={(body) => void addComment(body)}
          onDelete={() => void removePost()}
          onReload={() => {
            if (!serverPost) return;
            const next = toInput(serverPost);
            setDraft(next);
            setBaseline(JSON.stringify(next));
          }}
        />
      ) : null}

      {listsOpen ? (
        <div
          className="name-modal"
          onMouseDown={() => {
            setListsOpen(false);
            setTermWarning(null);
          }}
        >
          <div className="name-card team-card lists-card" onMouseDown={(event) => event.stopPropagation()}>
            <h2>Lists</h2>
            <p>For {payload.brand.name}. Renaming an entry updates the posts that use it.</p>
            {termWarning ? (
              <p className="banner">
                {termWarning.used === 1 ? "1 post uses" : `${termWarning.used} posts use`} "{termWarning.label}". Remove it from the list? Those posts keep this wording.{" "}
                <button type="button" onClick={() => void removeTerm(termWarning.id, true)}>
                  Remove
                </button>{" "}
                <button type="button" onClick={() => setTermWarning(null)}>
                  Cancel
                </button>
              </p>
            ) : null}
            {LIST_KINDS.map((kind) => {
              const terms = kind.id === "format" ? payload.lists.formats : kind.id === "pillar" ? payload.lists.pillars : payload.lists.themes;
              return (
                <section key={kind.id}>
                  <h3>{kind.title}</h3>
                  <ul className="team-list">
                    {terms.map((term) => (
                      <li key={`${term.id}-${term.label}`} className="team-row">
                        <input
                          aria-label={`${term.label} name`}
                          defaultValue={term.label}
                          maxLength={kind.id === "theme" ? 400 : 120}
                          onBlur={(event) => void renameTerm(term.id, event.target.value, term.label)}
                        />
                        <button type="button" className="btn quiet" onClick={() => void removeTerm(term.id)}>
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      void addTerm(kind.id, event.currentTarget);
                    }}
                  >
                    <input name="label" maxLength={kind.id === "theme" ? 400 : 120} placeholder={`Add a ${kind.singular}`} aria-label={`Add a ${kind.singular}`} />
                    <button className="btn primary" type="submit">
                      Add
                    </button>
                  </form>
                </section>
              );
            })}
            <div className="team-actions">
              <button
                className="btn"
                type="button"
                onClick={() => {
                  setListsOpen(false);
                  setTermWarning(null);
                }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {teamOpen ? (
        <div className="name-modal" onMouseDown={() => setTeamOpen(false)}>
          <form
            className="name-card team-card"
            onMouseDown={(event) => event.stopPropagation()}
            onSubmit={(event) => {
              event.preventDefault();
              void addPerson(event.currentTarget);
            }}
          >
            <h2>Team</h2>
            <p>These names fill the role menus on every post. Anyone can change who is assigned.</p>
            <ul className="team-list">
              {(payload.team ?? []).map((member) => (
                <li key={member.id} className="team-row">
                  <input
                    aria-label={`${member.name} name`}
                    defaultValue={member.name}
                    maxLength={60}
                    key={`${member.id}-${member.name}`}
                    onBlur={(event) => void renamePerson(member.id, event.target.value)}
                  />
                  <button type="button" className="btn quiet" onClick={() => void removePerson(member.id)}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
            <label htmlFor="person">Add someone</label>
            <input id="person" name="person" maxLength={60} placeholder="Name" />
            <div className="team-actions">
              <button className="btn primary" type="submit">
                Add
              </button>
              <button className="btn" type="button" onClick={() => setTeamOpen(false)}>
                Done
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {ready && nameOpen ? (
        <div className="name-modal">
          <form
            className="name-card"
            onSubmit={(event) => {
              event.preventDefault();
              const field = new FormData(event.currentTarget).get("editor");
              saveName(typeof field === "string" ? field : "");
            }}
          >
            <h2>Your name</h2>
            <p>Shown on comments and edits, and remembered in this browser.</p>
            <label htmlFor="editor">Name</label>
            <input id="editor" name="editor" defaultValue={name} maxLength={60} required autoFocus />
            <button className="btn primary" type="submit">
              Continue
            </button>
          </form>
        </div>
      ) : null}

      {uploadOpen ? (
        <div className="name-modal" onMouseDown={() => setUploadOpen(false)}>
          <div className="name-card upload-card" onMouseDown={(event) => event.stopPropagation()}>
            <h2>Add a month</h2>
            <p>
              This file is added to <strong>{payload.brand.name}</strong> only. Use the same columns: Date, Theme / Campaign, Content Pillar, Platforms, Format, Product Name, Image Link, Visual / Design Direction, Caption Idea (Khmer), Caption Gist (English), Hashtags, and Status.
            </p>
            <input
              type="file"
              accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void previewFile(file);
              }}
            />
            {uploadSummary ? (
              <ul className="import-list">
                {uploadSummary.months.map((item) => (
                  <li key={item.id}>
                    {item.title}: {item.posts} posts{item.products ? `, ${item.products} products` : ""}
                    {item.exists ? " · already on this showroom" : ""}
                  </li>
                ))}
              </ul>
            ) : null}
            {uploadSummary?.warnings.map((warning) => (
              <p key={warning} className="quiet">{warning}</p>
            ))}
            <div className="head-actions">
              {uploadSummary && uploadSummary.months.some((item) => item.exists) ? (
                <>
                  <button type="button" className="btn" disabled={saving} onClick={() => void commitImport("append")}>
                    Add alongside
                  </button>
                  <button type="button" className="btn primary" disabled={saving} onClick={() => void commitImport("replace")}>
                    Replace month
                  </button>
                </>
              ) : (
                <button type="button" className="btn primary" disabled={saving || !uploadSummary} onClick={() => void commitImport("create")}>
                  {saving ? "Adding…" : "Add this month"}
                </button>
              )}
              <button type="button" className="btn quiet" onClick={() => setUploadOpen(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {shortlistOpen && month ? (
        <div className="name-modal" onMouseDown={() => setShortlistOpen(false)}>
          <div className="name-card shortlist" onMouseDown={(event) => event.stopPropagation()}>
            <div className="section-head">
              <h2>Shortlist</h2>
              <button type="button" className="btn quiet" onClick={() => setShortlistOpen(false)}>
                Close
              </button>
            </div>
            <ul>
              {month.products.map((product) => (
                <li key={product.id}>
                  <strong>{product.name}</strong>
                  <span>
                    {[product.role, product.code, product.maker].filter(Boolean).join(" · ")}
                  </span>
                  <small>{productLines(product.sizeLabel).join(" ") || product.location}</small>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
      </div>
    </div>
  );
}
