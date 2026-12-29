"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CampaignBoard } from "./campaign-board";
import { MetricCards } from "./metric-cards";
import { AgendaList, MonthGrid, PostList, StatusBoard } from "./month-views";
import { PostDrawer } from "./post-drawer";
import { StrategyBanner } from "./strategy-banner";
import { requestJson } from "../lib/client-api";
import { readEditorName } from "../lib/editor";
import { getFirebaseAuth } from "../lib/firebase";
import { noteLocalChange } from "../lib/live";
import { goHome } from "../lib/paths";
import { isCalendarAdmin } from "../lib/store";
import { removeImageLink } from "../lib/photo-order";
import {
  EMPTY_FILTERS,
  STATUSES,
  campaignName,
  defaultRoles,
  emptyInput,
  filtersActive,
  linkedPostsForCampaign,
  postMatches,
  toInput,
  type CalendarPayload,
  type CatalogKind,
  type Filters,
  type Post,
  type PostInput,
  type RoleSlot,
  type ShowroomMetrics,
  type Status,
  type ThemeWeek,
} from "../lib/model";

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

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function suggestMonth(months: { year: number; month: number }[]): { year: number; month: number } {
  if (months.length === 0) {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Phnom_Penh", year: "numeric", month: "numeric" }).formatToParts(new Date());
    return {
      year: Number(parts.find((part) => part.type === "year")?.value ?? "2027"),
      month: Number(parts.find((part) => part.type === "month")?.value ?? "1"),
    };
  }
  const latest = [...months].sort((left, right) => left.year - right.year || left.month - right.month).at(-1);
  if (!latest) return { year: 2027, month: 2 };
  if (latest.month === 12) return { year: latest.year + 1, month: 1 };
  return { year: latest.year, month: latest.month + 1 };
}

type View = "calendar" | "list" | "board";
type ImportSummary = {
  months: { id: string; title: string; posts: number; products: number; exists: boolean }[];
  warnings: string[];
  conflict?: boolean;
};

async function sendJson<T>(url: string, method: string, body?: unknown): Promise<T> {
  const data = await requestJson<T>(url, method, body);
  if (method !== "GET") noteLocalChange();
  return data;
}

export function CalendarApp({
  initial,
  metrics: initialMetrics,
  compose = false,
  focusPost = "",
}: {
  initial: CalendarPayload;
  metrics: ShowroomMetrics;
  compose?: boolean;
  focusPost?: string;
}) {
  const [payload, setPayload] = useState(initial);
  const [metrics, setMetrics] = useState(initialMetrics);
  const [view, setView] = useState<View>("calendar");
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [name, setName] = useState("");
  const [openId, setOpenId] = useState<string | "new" | null>(null);
  const [draft, setDraft] = useState<PostInput | null>(null);
  const [baseline, setBaseline] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [syncedAt, setSyncedAt] = useState<Date | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [emptyYear, setEmptyYear] = useState(2027);
  const [emptyMonth, setEmptyMonth] = useState(2);
  const [pendingPhotos, setPendingPhotos] = useState<File[]>([]);
  const [pendingPhotoOrder, setPendingPhotoOrder] = useState<string[]>([]);
  const [admin, setAdmin] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [campaignFilter, setCampaignFilter] = useState<ThemeWeek | null>(null);
  const [selectedDay, setSelectedDay] = useState("");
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
    setName(readEditorName());
    setAdmin(isCalendarAdmin(getFirebaseAuth().currentUser?.email ?? ""));
    const sync = () => setName(readEditorName());
    window.addEventListener("lph-name", sync);
    const media = window.matchMedia("(max-width: 800px)");
    const onMedia = () => setMobile(media.matches);
    onMedia();
    media.addEventListener("change", onMedia);
    return () => {
      window.removeEventListener("lph-name", sync);
      media.removeEventListener("change", onMedia);
    };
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
    const data = await sendJson<CalendarPayload>(
      `/api/calendar?brand=${brand}${id ? `&month=${encodeURIComponent(id)}` : ""}`,
      "GET",
    );
    setPayload(data);
    setSyncedAt(new Date());
    const pulse = await sendJson<{ metrics: ShowroomMetrics }>(`/api/overview?brand=${brand}`, "GET").catch(() => null);
    if (pulse?.metrics) setMetrics(pulse.metrics);
    return data;
  }

  const blocking = dirty || openId === "new" || uploadOpen || teamOpen || listsOpen || pendingPhotos.length > 0 || filtersOpen;
  const blockRef = useRef(blocking);
  blockRef.current = blocking;
  const [queuedSync, setQueuedSync] = useState(false);

  useEffect(() => {
    const onRemote = () => {
      if (blockRef.current) setQueuedSync(true);
      else void refresh().catch(() => undefined);
    };
    window.addEventListener("lph-remote", onRemote);
    return () => window.removeEventListener("lph-remote", onRemote);
    // Refresh when another teammate changes something, unless a draft is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brand, payload.month?.id]);

  useEffect(() => {
    if (!queuedSync || blocking) return;
    setQueuedSync(false);
    void refresh().catch(() => undefined);
    // Apply a held update once the draft or modal closes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queuedSync, blocking]);

  function requireName(): string | null {
    const trimmed = name.trim();
    if (trimmed) return trimmed;
    window.dispatchEvent(new Event("lph-edit-name"));
    return null;
  }

  function openPost(post: Post) {
    const next = toInput(post);
    setPendingPhotos([]);
    setPendingPhotoOrder(post.photoOrder);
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
    setPendingPhotos([]);
    setPendingPhotoOrder([]);
    setOpenId("new");
    setDraft(next);
    setBaseline(JSON.stringify(next));
    setError("");
  }

  function openMonthModal() {
    const next = suggestMonth(payload.months);
    setEmptyYear(next.year);
    setEmptyMonth(next.month);
    setUploadFile(null);
    setUploadSummary(null);
    setUploadOpen(true);
    setError("");
  }

  async function chooseMonth(id: string) {
    setFilters(EMPTY_FILTERS);
    setCampaignFilter(null);
    setSelectedDay("");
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
    await sendJson(path, method, { ...body, brand, actorName });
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
        const created = await sendJson<{ id: string }>("/api/posts", "POST", { ...draft, brand, actorName });
        let photoError = "";
        if (pendingPhotos.length > 0) {
          const form = new FormData();
          for (const file of pendingPhotos) form.append("file", file);
          form.set("actorName", actorName);
          try {
            await sendJson(`/api/posts/${created.id}/photo`, "POST", form);
            const photos = await sendJson<{ photos: { id: string }[] }>(`/api/posts/${created.id}/photo`, "GET");
            const uploaded = photos.photos.map((photo) => photo.id);
            const photoOrder = pendingPhotoOrder.map((key) => {
              if (!key.startsWith("p:")) return key;
              const id = uploaded[Number(key.slice(2))];
              return id ? `u:${id}` : key;
            });
            await sendJson(`/api/posts/${created.id}/photo-order`, "POST", { photoOrder });
            setPendingPhotos([]);
            setPendingPhotoOrder([]);
          } catch (caught) {
            photoError = caught instanceof Error ? caught.message : "Could not upload that photo.";
          }
        } else if (pendingPhotoOrder.length > 0) {
          await sendJson(`/api/posts/${created.id}/photo-order`, "POST", { photoOrder: pendingPhotoOrder }).catch(() => undefined);
          setPendingPhotoOrder([]);
        }
        const monthId = `${brand}-${draft.postDate.slice(0, 7)}`;
        const data = await refresh(monthId);
        const post = data.month?.posts.find((item) => item.id === created.id);
        if (post) openPost(post);
        else setOpenId(null);
        if (photoError) setError(photoError);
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
      const { apiFetch } = await import("../lib/client-api");
      const response = await apiFetch(`/api/terms/${id}`, {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ brand, actorName, confirm }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string; used?: number; label?: string };
      if (response.status === 401) {
        goHome();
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
      const summary = await sendJson<ImportSummary>("/api/import", "POST", form);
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
    const actorName = requireName();
    if (!actorName) return;
    setSaving(true);
    setError("");
    const form = new FormData();
    form.set("brand", brand);
    form.set("mode", mode);
    form.set("actorName", actorName);
    form.set("file", uploadFile);
    try {
      const summary = await sendJson<ImportSummary>("/api/import", "POST", form);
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

  async function createEmptyMonth() {
    const actorName = requireName();
    if (!actorName) return;
    setSaving(true);
    setError("");
    try {
      const created = await sendJson<{ id: string; title: string; created: boolean }>("/api/months", "POST", {
        brand,
        year: emptyYear,
        month: emptyMonth,
        actorName,
      });
      setUploadOpen(false);
      setUploadFile(null);
      setUploadSummary(null);
      const url = new URL(window.location.href);
      url.searchParams.set("month", created.id);
      window.history.replaceState(null, "", url);
      await refresh(created.id);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not create that month.");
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

  const openNewRef = useRef(openNew);
  openNewRef.current = openNew;
  const openPostRef = useRef(openPost);
  openPostRef.current = openPost;
  const focused = useRef(false);

  useEffect(() => {
    if (compose) openNewRef.current();
  }, [compose]);

  useEffect(() => {
    if (focused.current || !focusPost || !payload.month) return;
    const post = payload.month.posts.find((item) => item.id === focusPost);
    if (!post) return;
    focused.current = true;
    openPostRef.current(post);
  }, [focusPost, payload.month]);

  useEffect(() => {
    const onNew = () => openNewRef.current();
    window.addEventListener("lph-new-post", onNew);
    return () => window.removeEventListener("lph-new-post", onNew);
  }, []);

  const month = payload.month;
  const filtered = useMemo(() => {
    if (!month) return [];
    const base = month.posts.filter((post) => postMatches(post, filters));
    if (!campaignFilter) return base;
    const ids = new Set(linkedPostsForCampaign(campaignFilter, month.posts, month.themes).map((post) => post.id));
    return base.filter((post) => ids.has(post.id));
  }, [month, filters, campaignFilter]);
  const agendaPosts = useMemo(() => {
    const today = selectedDay || new Date().toISOString().slice(0, 10);
    return filtered.filter((post) => post.postDate >= today);
  }, [filtered, selectedDay]);
  const formats = catalogChoices(payload.lists.formats, month?.posts.map((post) => post.format) ?? []);
  const pillars = catalogChoices(payload.lists.pillars, month?.posts.map((post) => post.pillar) ?? []);
  const themes = catalogChoices(payload.lists.themes, month?.posts.map((post) => post.theme) ?? []);

  return (
      <div className="brand-root" data-brand={brand}>
      <div className="workspace">
        <div className="page-head">
          <div>
            <h1>Content Calendar</h1>
            <p className="lede">{payload.brand.name}</p>
          </div>
        </div>
        <MetricCards metrics={metrics} />
        {null}

        {error ? <p className="banner">{error}</p> : null}

        {!month ? (
          <div className="empty-state">
            <h2 className="display">No months yet</h2>
            <p>Start a month here, then add posts with + New post. Or upload a spreadsheet. Posts added here stay on {payload.brand.name}.</p>
            <div className="head-actions">
              <button type="button" className="btn primary" onClick={openMonthModal}>
                + New month
              </button>
              <button type="button" className="btn" onClick={() => openNew()}>
                Add a post
              </button>
            </div>
          </div>
        ) : (
          <>
            {month.year === 2027 && month.month === 1 && month.strategy ? (
              <StrategyBanner strategy={month.strategy} posts={month.posts} members={payload.team ?? []} />
            ) : null}
            <CampaignBoard
              themes={month.themes}
              posts={month.posts}
              year={month.year}
              admin={admin}
              mobile={mobile}
              onOpenPost={openPost}
              onFilterCampaign={setCampaignFilter}
              onSaveThemes={async (next) => {
                await mutate(`/api/months/${month.id}`, "PATCH", { themes: next });
                await refresh();
              }}
            />
            {campaignFilter ? (
              <p className="banner">
                Showing {campaignName(campaignFilter)} only.{" "}
                <button type="button" onClick={() => setCampaignFilter(null)}>Show all posts</button>
              </p>
            ) : null}

            <div className="toolbar calendar-toolbar">
              <div className="month-nav">
                <button type="button" className="btn quiet" aria-label="Previous month" onClick={() => {
                  const index = payload.months.findIndex((item) => item.id === month.id);
                  const prev = payload.months[index - 1];
                  if (prev) void chooseMonth(prev.id);
                }}>‹</button>
                <label className="month-pick">
                  <span className="sr">Month</span>
                  <select value={month.id} onChange={(event) => void chooseMonth(event.target.value)}>
                    {payload.months.map((item) => (
                      <option key={item.id} value={item.id}>{item.title}</option>
                    ))}
                  </select>
                </label>
                <button type="button" className="btn quiet" aria-label="Next month" onClick={() => {
                  const index = payload.months.findIndex((item) => item.id === month.id);
                  const next = payload.months[index + 1];
                  if (next) void chooseMonth(next.id);
                }}>›</button>
              </div>
              {!mobile ? (
                <div className="segment" role="group" aria-label="View">
                  {(["calendar", "list", "board"] as View[]).map((item) => (
                    <button key={item} type="button" aria-pressed={view === item} onClick={() => setView(item)}>
                      {item === "calendar" ? "Month" : item === "list" ? "Table" : "Pipeline"}
                    </button>
                  ))}
                </div>
              ) : null}
              <button type="button" className={filtersActive(filters) ? "btn on" : "btn"} onClick={() => setFiltersOpen(true)}>
                Filters
              </button>
              {!mobile ? (
                <input
                  className="toolbar-search"
                  value={filters.search}
                  placeholder="Search"
                  aria-label="Search posts"
                  onChange={(event) => setFilters({ ...filters, search: event.target.value })}
                />
              ) : null}
              {admin && !mobile ? (
                <>
                  <button type="button" className="btn" onClick={() => { setTeamOpen(true); setError(""); }}>Team</button>
                  <button type="button" className="btn" onClick={() => { setListsOpen(true); setTermWarning(null); setError(""); }}>Lists</button>
                </>
              ) : null}
              <button type="button" className="btn" onClick={openMonthModal}>+ New month</button>
              <button type="button" className="btn primary" onClick={() => openNew()}>+ New post</button>
              <p className="count">
                {filtersActive(filters) || campaignFilter ? `${filtered.length} of ${month.posts.length}` : month.posts.length} posts
                {syncedAt ? <span> · synced</span> : null}
              </p>
            </div>

            {mobile ? (
              <>
                <MonthGrid
                  year={month.year}
                  month={month.month}
                  posts={filtered}
                  onOpen={openPost}
                  onCreate={openNew}
                  compact
                  selectedDay={selectedDay}
                  onSelectDay={setSelectedDay}
                />
                <div className="section-head">
                  <h2>Upcoming posts</h2>
                  <small>{month.posts.length} posts in {month.title}</small>
                </div>
                <AgendaList posts={selectedDay ? filtered.filter((post) => post.postDate === selectedDay) : agendaPosts} onOpen={openPost} />
              </>
            ) : (
              <>
                {view === "calendar" ? (
                  <MonthGrid year={month.year} month={month.month} posts={filtered} onOpen={openPost} onCreate={openNew} />
                ) : null}
                {view === "list" ? <PostList posts={filtered} onOpen={openPost} onStatus={(post, status) => void changeStatus(post, status)} /> : null}
                {view === "board" ? <StatusBoard posts={filtered} onOpen={openPost} onStatus={(post, status) => void changeStatus(post, status)} /> : null}
              </>
            )}
            {(filtersActive(filters) || campaignFilter) && filtered.length === 0 ? <p className="empty-copy">No posts match these filters.</p> : null}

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
          onClose={() => { setOpenId(null); setDraft(null); setPendingPhotos([]); setPendingPhotoOrder([]); }}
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
          actorName={name}
          pendingPhotos={pendingPhotos}
          photoOrder={pendingPhotoOrder}
          onPendingPhotos={setPendingPhotos}
          onPhotoOrder={setPendingPhotoOrder}
          mobile={mobile}
          onChecklist={(slot, done) => {
            if (!openId || openId === "new") return;
            void mutate(`/api/posts/${openId}`, "PATCH", { checklist: { [slot]: done } }).then(() => refresh()).catch((caught) => {
              setError(caught instanceof Error ? caught.message : "Could not update the checklist.");
            });
          }}
          onPhoto={(change) => {
            if (change?.removedLinkId) {
              setDraft((current) => (current ? { ...current, imageLinks: change.imageLinks ?? removeImageLink(current.imageLinks, change.removedLinkId ?? "") } : current));
              setBaseline((current) => {
                if (!current) return current;
                const parsed = JSON.parse(current) as PostInput;
                parsed.imageLinks = removeImageLink(parsed.imageLinks, change.removedLinkId ?? "");
                return JSON.stringify(parsed);
              });
            }
            void refresh().catch((caught) => setError(caught instanceof Error ? caught.message : "Could not refresh."));
          }}
        />
      ) : null}

      {filtersOpen ? (
        <div className={mobile ? "filter-sheet" : "filter-pop"} onMouseDown={() => setFiltersOpen(false)}>
          <div className="filter-card" onMouseDown={(event) => event.stopPropagation()}>
            <div className="section-head">
              <h2>Filters</h2>
              <button type="button" className="btn quiet" onClick={() => { setFilters(EMPTY_FILTERS); setCampaignFilter(null); }}>Clear all</button>
            </div>
            <p className="eyebrow">Status</p>
            <div className="chips">
              {STATUSES.map((status) => (
                <button key={status} type="button" className={filters.status === status ? "chip on" : "chip"} onClick={() => setFilters({ ...filters, status: filters.status === status ? "" : status })}>
                  {status}
                </button>
              ))}
            </div>
            <p className="eyebrow">Platform</p>
            <div className="chips">
              {["Facebook", "Instagram", "TikTok", "Telegram"].map((platform) => {
                const on = filters.platforms.includes(platform);
                return (
                  <button key={platform} type="button" className={on ? "chip on" : "chip"} onClick={() => setFilters({ ...filters, platforms: on ? filters.platforms.filter((item) => item !== platform) : [...filters.platforms, platform] })}>
                    {platform}
                  </button>
                );
              })}
            </div>
            <label>
              Format
              <select value={filters.format} onChange={(event) => setFilters({ ...filters, format: event.target.value })}>
                <option value="">All formats</option>
                {formats.map((format) => <option key={format} value={format}>{format}</option>)}
              </select>
            </label>
            <label>
              Theme
              <select value={filters.theme} onChange={(event) => setFilters({ ...filters, theme: event.target.value })}>
                <option value="">All themes</option>
                {themes.map((theme) => <option key={theme} value={theme}>{theme}</option>)}
              </select>
            </label>
            <label>
              Pillar
              <select value={filters.pillar} onChange={(event) => setFilters({ ...filters, pillar: event.target.value })}>
                <option value="">All pillars</option>
                {pillars.map((pillar) => <option key={pillar} value={pillar}>{pillar}</option>)}
              </select>
            </label>
            <label>
              Person
              <select value={filters.person} onChange={(event) => setFilters({ ...filters, person: event.target.value })}>
                <option value="">Anyone</option>
                {(payload.team ?? []).map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
              </select>
            </label>
            <label>
              Search
              <input value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} />
            </label>
            {admin && mobile ? (
              <div className="head-actions">
                <button type="button" className="btn" onClick={() => { setFiltersOpen(false); setTeamOpen(true); }}>Team</button>
                <button type="button" className="btn" onClick={() => { setFiltersOpen(false); setListsOpen(true); }}>Lists</button>
              </div>
            ) : null}
            <button type="button" className="btn primary" onClick={() => setFiltersOpen(false)}>
              Show {filtered.length} posts
            </button>
          </div>
        </div>
      ) : null}

      {listsOpen && admin ? (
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

      {teamOpen && admin ? (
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
            <p>These names fill the role menus on every post. Only the admin account can change this list.</p>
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

      {uploadOpen ? (
        <div className="name-modal" onMouseDown={() => setUploadOpen(false)}>
          <div className="name-card upload-card" onMouseDown={(event) => event.stopPropagation()}>
            <h2>New month</h2>
            <section className="month-path">
              <h3>Create it here</h3>
              <p>Pick a month, such as February 2027, and start it empty. Then add posts with + New post. No spreadsheet needed.</p>
              <div className="month-picks">
                <label>
                  Month
                  <select value={emptyMonth} onChange={(event) => setEmptyMonth(Number(event.target.value))}>
                    {MONTH_NAMES.map((label, index) => (
                      <option key={label} value={index + 1}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Year
                  <select value={emptyYear} onChange={(event) => setEmptyYear(Number(event.target.value))}>
                    {Array.from(new Set([emptyYear, ...payload.months.map((item) => item.year), 2026, 2027, 2028, 2029, 2030, 2031, 2032]))
                      .filter((year) => year >= 2024 && year <= 2040)
                      .sort((left, right) => left - right)
                      .map((year) => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                  </select>
                </label>
              </div>
              <button type="button" className="btn primary" disabled={saving} onClick={() => void createEmptyMonth()}>
                {saving ? "Creating…" : `Create ${MONTH_NAMES[emptyMonth - 1] ?? ""} ${emptyYear}`}
              </button>
            </section>
            <div className="or-line"><span>or</span></div>
            <section className="month-path">
              <h3>Upload a spreadsheet</h3>
              <p>
                Add an .xlsx or .csv to <strong>{payload.brand.name}</strong>. Use the same columns: Date, Theme / Campaign, Content Pillar, Platforms, Format, Product Name, Image Link, Visual / Design Direction, Caption Idea (Khmer), Caption Gist (English), Hashtags, and Status.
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
            </section>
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
                  <span>{[product.role, product.maker].filter(Boolean).join(" · ")}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
      </div>
  );
}
