"use client";

import { useEffect, useMemo, useState } from "react";
import { getFirebaseAuth } from "../lib/firebase";
import { readEditorName } from "../lib/editor";
import { badgeDate, isIsoDate, longDate, phnomPenhDate, type BrandId } from "../lib/model";
import {
  AD_FORMATS,
  AD_OBJECTIVES,
  AD_PLATFORMS,
  AD_STATUSES,
  ADS_QUICK_TASKS,
  activeAdFromPick,
  calendarDayCount,
  canonicalName,
  carriedOverLabel,
  cloneTasksForEvening,
  dateNavLabel,
  doneCount,
  emptyReport,
  eveningIsSubmitted,
  EVENING_STATUSES,
  greetingFor,
  greetingName,
  hasKhmer,
  isAdsReporter,
  isReportAdmin,
  morningIsSubmitted,
  newAdId,
  newTaskId,
  normalizeEmail,
  phnomPenhStamp,
  reportDateParts,
  runningDayCount,
  shiftIsoDate,
  showroomLabel,
  startedDayLabel,
  taskFromPick,
  titledTasks,
  upsertActiveAd,
  type ActiveAd,
  type CalendarPick,
  type DailyReport,
  type ReportMember,
  type ReportShowroom,
  type ReportTask,
} from "../lib/reports";
import {
  listReportMembers,
  loadCalendarPicks,
  loadReport,
  loadReportsForDate,
  loadReportsForOwner,
  saveMemberProfile,
  saveReport,
} from "../lib/report-store";
import { copyReportPng, renderReportPng, reportFileName, saveOrShareReportPng } from "../lib/report-export";

type Tab = "morning" | "evening";
type PickMode = "morning" | "evening" | null;

function currentUser() {
  const user = getFirebaseAuth().currentUser;
  return {
    email: normalizeEmail(user?.email),
    name: readEditorName() || user?.displayName || "",
  };
}

function statusClass(status: string): string {
  return `report-status status-${status.toLowerCase().replace(/\s+/g, "-")}`;
}

export function ReportsView({ brand }: { brand: BrandId }) {
  const user = currentUser();
  const admin = isReportAdmin(user.email);
  const today = phnomPenhDate();
  const [date, setDate] = useState(today);
  const [tab, setTab] = useState<Tab>("morning");
  const [members, setMembers] = useState<ReportMember[]>([]);
  const [dayReports, setDayReports] = useState<DailyReport[]>([]);
  const [history, setHistory] = useState<DailyReport[]>([]);
  const [selectedEmail, setSelectedEmail] = useState(user.email);
  const [draft, setDraft] = useState<DailyReport>(emptyReport(user.email, user.name, today));
  const [picks, setPicks] = useState<CalendarPick[]>([]);
  const [pickMode, setPickMode] = useState<PickMode>(null);
  const [pickIntent, setPickIntent] = useState<"publish" | "boost" | null>(null);
  const [pickFilter, setPickFilter] = useState<"all" | BrandId>("all");
  const [pickQuery, setPickQuery] = useState("");
  const [otherOpen, setOtherOpen] = useState<Tab | null>(null);
  const [otherTitle, setOtherTitle] = useState("");
  const [otherShowroom, setOtherShowroom] = useState<ReportShowroom>(brand);
  const [otherNote, setOtherNote] = useState("");
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [busy, setBusy] = useState(false);
  const [carriedFrom, setCarriedFrom] = useState("");
  const [boostCustomOpen, setBoostCustomOpen] = useState(false);
  const [boostCustomTitle, setBoostCustomTitle] = useState("");
  const [boostCustomShowroom, setBoostCustomShowroom] = useState<"lpl" | "lph">(brand === "lpl" ? "lpl" : "lph");
  const [boostCustomTab, setBoostCustomTab] = useState<Tab>("morning");

  const greeting = greetingFor(greetingName(user.email, user.name));
  const selectedMember = members.find((member) => member.email === selectedEmail) ?? {
    email: selectedEmail,
    name: canonicalName(selectedEmail, draft.ownerName || user.name),
  };
  const ownCard = selectedEmail === user.email;
  const adsWorkflow = isAdsReporter(selectedEmail);
  const dayCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const task of [...draft.morningTasks, ...draft.eveningTasks]) {
      if (task.calendarPostId) counts[task.calendarPostId] = calendarDayCount(history, task.calendarPostId, date);
    }
    return counts;
  }, [draft, history, date]);

  async function refresh(nextDate = date, nextEmail = selectedEmail) {
    const me = currentUser();
    await saveMemberProfile(me.name).catch(() => undefined);
    const [roster, reports, ownHistory] = await Promise.all([
      admin ? listReportMembers() : Promise.resolve([{ email: me.email, name: me.name }]),
      loadReportsForDate(nextDate),
      loadReportsForOwner(admin ? nextEmail : me.email),
    ]);
    setMembers(roster);
    setDayReports(reports);
    setHistory(ownHistory);
    const owner = roster.find((member) => member.email === nextEmail) ?? { email: nextEmail, name: me.name };
    const existing = reports.find((report) => report.ownerEmail === nextEmail);
    const loaded = existing ? { report: existing, carriedFrom: "" } : await loadReport(nextDate, nextEmail, owner.name);
    const next = { ...loaded.report, ownerName: canonicalName(nextEmail, loaded.report.ownerName || owner.name) };
    if (next.eveningTasks.length === 0 && next.morningTasks.length > 0 && !next.eveningSubmittedAt) {
      next.eveningTasks = cloneTasksForEvening(next.morningTasks);
    }
    setDraft(next);
    setCarriedFrom(loaded.carriedFrom);
  }

  useEffect(() => {
    void refresh(date, selectedEmail).catch((caught: unknown) => {
      setError(caught instanceof Error ? caught.message : "Could not open Reports.");
    });
    // Load the shared daily reports for the selected date and person.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, selectedEmail]);

  useEffect(() => {
    if (!pickMode) return;
    void loadCalendarPicks()
      .then(setPicks)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load the calendar."));
  }, [pickMode]);

  function updateTasks(which: Tab, tasks: ReportTask[]) {
    setDraft((current) => (which === "morning" ? { ...current, morningTasks: tasks } : { ...current, eveningTasks: tasks }));
  }

  function moveTask(which: Tab, index: number, direction: -1 | 1) {
    const tasks = [...(which === "morning" ? draft.morningTasks : draft.eveningTasks)];
    const next = index + direction;
    if (next < 0 || next >= tasks.length) return;
    const [item] = tasks.splice(index, 1);
    if (!item) return;
    tasks.splice(next, 0, item);
    updateTasks(which, tasks);
  }

  async function persist(submit: "morning" | "evening" | null, announce = true): Promise<DailyReport | null> {
    if (!ownCard) return null;
    if (submit === "morning" && titledTasks(draft.morningTasks).length === 0) {
      setError("Add at least one task before submitting.");
      return null;
    }
    if (submit === "evening" && titledTasks(draft.eveningTasks).length === 0) {
      setError("Add at least one task before submitting.");
      return null;
    }
    setBusy(true);
    setError("");
    try {
      const stamp = new Date().toISOString();
      const alreadyMorning = Boolean(draft.morningSubmittedAt);
      const alreadyEvening = Boolean(draft.eveningSubmittedAt);
      const next: DailyReport = {
        ...draft,
        ownerEmail: user.email,
        ownerName: canonicalName(user.email, user.name || draft.ownerName),
        date,
        morningSubmittedAt: submit === "morning" ? draft.morningSubmittedAt || stamp : draft.morningSubmittedAt,
        eveningSubmittedAt: submit === "evening" ? draft.eveningSubmittedAt || stamp : draft.eveningSubmittedAt,
      };
      const saved = await saveReport(next);
      setDraft(saved);
      setCarriedFrom("");
      await refresh(date, selectedEmail);
      if (announce) {
        if (submit === "morning") setToast(alreadyMorning ? "Morning Plan saved." : "Morning Plan submitted.");
        else if (submit === "evening") setToast(alreadyEvening ? "Evening Results saved." : "Evening Results submitted.");
        else setToast("Draft saved.");
      }
      return saved;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save that report.");
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function exportCard(kind: "copy" | "save", report: DailyReport = draft) {
    const blob = await renderReportPng(report, tab, dayCounts);
    if (kind === "copy") {
      const copied = await copyReportPng(blob);
      setToast(copied ? "Copied image." : "Copy is not available in this browser. Use Save PNG.");
      return;
    }
    const result = await saveOrShareReportPng(blob, reportFileName(report, tab));
    setToast(result === "shared" ? "Ready to share." : "PNG saved.");
  }

  async function submitAndExport(kind: "copy" | "save") {
    const tasksForTab = tab === "morning" ? draft.morningTasks : draft.eveningTasks;
    if (titledTasks(tasksForTab).length === 0) {
      setError("Add at least one task before submitting.");
      return;
    }
    if (!ownCard) {
      setError("");
      try {
        await exportCard(kind);
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Could not export that card.");
      }
      return;
    }
    const saved = await persist(tab, false);
    if (!saved) return;
    try {
      await exportCard(kind, saved);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not export that card.");
    }
  }

  function closePicker() {
    setPickMode(null);
    setPickIntent(null);
  }

  function openPicker(mode: Tab, intent: "publish" | "boost" | null = null) {
    setPickIntent(intent);
    setPickFilter("all");
    setPickQuery("");
    setPickMode(mode);
  }

  function rememberBoost(ad: ActiveAd) {
    setDraft((current) => ({ ...current, activeAds: upsertActiveAd(current.activeAds ?? [], ad) }));
  }

  function addPick(pick: CalendarPick) {
    if (!pickMode) return;
    const tasks = pickMode === "morning" ? draft.morningTasks : draft.eveningTasks;
    const title = pickIntent === "publish" ? `Publish: ${pick.title}` : pickIntent === "boost" ? `Boost: ${pick.title}` : pick.title;
    if (tasks.some((task) => task.calendarPostId === pick.id && task.title === title)) {
      closePicker();
      return;
    }
    const task = taskFromPick(pick);
    task.title = title;
    if (pickMode === "evening") task.status = "In progress";
    updateTasks(pickMode, [...tasks, task]);
    if (pickIntent === "boost") rememberBoost(activeAdFromPick(pick, date));
    closePicker();
  }

  function addWithoutCalendar() {
    if (pickIntent === "boost") {
      setBoostCustomTab(pickMode ?? tab);
      closePicker();
      setBoostCustomTitle("");
      setBoostCustomShowroom(otherShowroom === "lpl" ? "lpl" : "lph");
      setBoostCustomOpen(true);
      return;
    }
    addQuickTask("Publish posts");
    closePicker();
  }

  function addCustomBoost() {
    const title = boostCustomTitle.trim();
    if (!title) return;
    const tasks = boostCustomTab === "morning" ? draft.morningTasks : draft.eveningTasks;
    const taskTitle = title.startsWith("Boost:") ? title : `Boost: ${title}`;
    const task: ReportTask = {
      id: newTaskId(),
      kind: "other",
      calendarPostId: "",
      showroom: boostCustomShowroom,
      postDate: date,
      format: "",
      title: taskTitle,
      note: "",
      status: boostCustomTab === "evening" ? "In progress" : "",
      resultNote: "",
    };
    updateTasks(boostCustomTab, [...tasks, task]);
    rememberBoost({
      id: newAdId(),
      title,
      showroom: boostCustomShowroom,
      objective: "Message",
      platform: "Facebook",
      format: "Video",
      startDate: date,
      status: "running",
    });
    setBoostCustomOpen(false);
    setBoostCustomTitle("");
  }

  function addQuickTask(title: string) {
    const task: ReportTask = {
      id: newTaskId(),
      kind: "other",
      calendarPostId: "",
      showroom: otherShowroom,
      postDate: date,
      format: "",
      title,
      note: "",
      status: tab === "evening" ? "In progress" : "",
      resultNote: "",
    };
    updateTasks(tab, [...(tab === "morning" ? draft.morningTasks : draft.eveningTasks), task]);
  }

  function addOther(which: Tab) {
    const title = otherTitle.trim();
    if (!title) return;
    const task: ReportTask = {
      id: newTaskId(),
      kind: "other",
      calendarPostId: "",
      showroom: otherShowroom,
      postDate: date,
      format: "",
      title,
      note: which === "morning" ? otherNote.trim() : "",
      status: which === "evening" ? "In progress" : "",
      resultNote: which === "evening" ? otherNote.trim() : "",
    };
    updateTasks(which, [...(which === "morning" ? draft.morningTasks : draft.eveningTasks), task]);
    setOtherOpen(null);
    setOtherTitle("");
    setOtherNote("");
  }

  const visiblePicks = picks
    .filter((pick) => {
      if (pickFilter !== "all" && pick.showroom !== pickFilter) return false;
      const q = pickQuery.trim().toLowerCase();
      if (!q) return true;
      return [pick.title, pick.format, pick.postDate, showroomLabel(pick.showroom)].join(" ").toLowerCase().includes(q);
    })
    .sort((left, right) => {
      if (pickIntent === "boost" && left.boost !== right.boost) return left.boost ? -1 : 1;
      return left.postDate.localeCompare(right.postDate) || left.title.localeCompare(right.title);
    });

  const morningCount = members.filter((member) => morningIsSubmitted(dayReports.find((report) => report.ownerEmail === member.email))).length;
  const eveningCount = members.filter((member) => eveningIsSubmitted(dayReports.find((report) => report.ownerEmail === member.email))).length;
  const tasks = tab === "morning" ? draft.morningTasks : draft.eveningTasks;
  const past = history.filter((report) => report.date !== date);

  return (
    <div className="page reports-page">
      <p className="eyebrow">Daily Report</p>
      <div className="page-head">
        <div>
          <h1>{greeting.heading}</h1>
          <p className="lede">{greeting.subtitle}</p>
        </div>
        <div className="report-date-switch">
          <button type="button" className="btn" onClick={() => setDate(shiftIsoDate(date, -1))} aria-label="Previous day">
            ‹
          </button>
          <button
            type="button"
            className="btn report-date-label"
            onClick={() => setDate(today)}
            aria-label={date === today ? "Today" : `Jump back to today from ${dateNavLabel(date, today)}`}
          >
            {dateNavLabel(date, today)}
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => setDate(shiftIsoDate(date, 1))}
            aria-label="Next day"
            disabled={date >= today}
          >
            ›
          </button>
        </div>
      </div>
      <p className="quiet">{longDate(date)}</p>
      {error ? <p className="banner">{error}</p> : null}
      {toast ? <p className="sync-pill report-toast">{toast}</p> : null}

      {admin ? (
        <section className="panel report-checkins">
          <div className="panel-head">
            <h2>Today&apos;s Check-ins</h2>
            <p className="quiet">
              Morning {morningCount}/{members.length} submitted · Evening {eveningCount}/{members.length} submitted
            </p>
          </div>
          <div className="report-checkin-row">
            {members.map((member) => {
              const report = dayReports.find((item) => item.ownerEmail === member.email);
              return (
                <button
                  key={member.email}
                  type="button"
                  className={member.email === selectedEmail ? "report-checkin on" : "report-checkin"}
                  onClick={() => setSelectedEmail(member.email)}
                >
                  <strong>{canonicalName(member.email, member.name)}</strong>
                  <span>Morning {morningIsSubmitted(report) ? "✓" : "Pending"}</span>
                  <span>Evening {eveningIsSubmitted(report) ? "✓" : "Pending"}</span>
                </button>
              );
            })}
          </div>
        </section>
      ) : null}

      <section className="panel report-card">
        <div className="panel-head">
          <div>
            <h2>{canonicalName(selectedMember.email, selectedMember.name)}</h2>
            <div className="report-pills">
              <span className={morningIsSubmitted(draft) ? "chip on" : "chip"}>Morning {morningIsSubmitted(draft) ? "submitted" : "draft"}</span>
              <span className={eveningIsSubmitted(draft) ? "chip on" : "chip"}>Evening {eveningIsSubmitted(draft) ? "submitted" : "draft"}</span>
            </div>
          </div>
        </div>
        <div className="report-tabs" role="tablist">
          <button type="button" className={tab === "morning" ? "btn primary" : "btn"} onClick={() => setTab("morning")}>
            Morning Plan
          </button>
          <button type="button" className={tab === "evening" ? "btn primary" : "btn"} onClick={() => setTab("evening")}>
            Evening Results
          </button>
        </div>

        {tab === "evening" && ownCard ? (
          <button
            type="button"
            className="btn quiet"
            onClick={() => updateTasks("evening", cloneTasksForEvening(draft.morningTasks))}
          >
            Sync from Morning
          </button>
        ) : null}

        <article className="report-sheet" data-tab={tab}>
          <span className="report-sheet-stripe" aria-hidden="true" />
          <header className="report-sheet-head">
            <div className="report-sheet-date">
              <span className="report-sheet-day">{reportDateParts(date).day}</span>
              <span className="report-sheet-month">{reportDateParts(date).month}</span>
              <span className="report-sheet-weekday">{reportDateParts(date).weekday}</span>
            </div>
            <div className="report-sheet-who">
              <p className="report-sheet-kicker">{tab === "morning" ? "Morning Plan" : "Evening Results"}</p>
              <h2>{canonicalName(selectedMember.email, selectedMember.name)}</h2>
              <p className="report-sheet-mark">LPH-Marketing</p>
            </div>
          </header>
          {tab === "evening" ? (
            <div className="report-sheet-progress">
              <span>
                {doneCount(tasks)} of {tasks.length} done
              </span>
              <div className="report-sheet-bar" aria-hidden="true">
                <i style={{ width: `${tasks.length ? (doneCount(tasks) / tasks.length) * 100 : 0}%` }} />
              </div>
            </div>
          ) : (
            <p className="report-sheet-count">{tasks.length} planned</p>
          )}
          <ol className="report-sheet-list">
            {tasks.length === 0 ? <p className="quiet">{tab === "morning" ? "No morning tasks yet." : "No evening results yet."}</p> : null}
            {tasks.map((task, index) => {
              const note = tab === "morning" ? task.note : task.resultNote;
              return (
                <li key={task.id} className="report-sheet-item">
                  <span className="report-sheet-num">{String(index + 1).padStart(2, "0")}</span>
                  <div className="report-sheet-body">
                    <div className="report-task-top">
                      <span className={`showroom-pill pill-${task.showroom}`}>{showroomLabel(task.showroom)}</span>
                      {task.format ? <span className="chip">{task.format}</span> : null}
                      {task.calendarPostId && dayCounts[task.calendarPostId] ? <span className="report-day-pill">Day {dayCounts[task.calendarPostId]}</span> : null}
                      {task.postDate && isIsoDate(task.postDate) ? <span className="quiet">{badgeDate(task.postDate)}</span> : null}
                    </div>
                    <strong className={hasKhmer(task.title) ? "km" : undefined}>{task.title}</strong>
                    {tab === "evening" && !ownCard && task.status ? <span className={`${statusClass(task.status)} on`}>{task.status}</span> : null}
                    {tab === "evening" && ownCard ? (
                      <div className="report-status-row">
                        {EVENING_STATUSES.map((status) => (
                          <button
                            key={status}
                            type="button"
                            className={task.status === status ? `${statusClass(status)} on` : statusClass(status)}
                            disabled={!ownCard}
                            onClick={() =>
                              updateTasks(
                                "evening",
                                draft.eveningTasks.map((item) => (item.id === task.id ? { ...item, status } : item)),
                              )
                            }
                          >
                            {status}
                          </button>
                        ))}
                      </div>
                    ) : null}
                    {note ? <p className={hasKhmer(note) ? "report-sheet-note km" : "report-sheet-note"}>{note}</p> : null}
                    {ownCard ? (
                      <label className="report-sheet-note-edit">
                        {tab === "morning" ? "Plan note" : "Result note"}
                        <input
                          className={hasKhmer(note) ? "km" : undefined}
                          value={note}
                          onChange={(event) =>
                            updateTasks(
                              tab,
                              tasks.map((item) =>
                                item.id === task.id
                                  ? tab === "morning"
                                    ? { ...item, note: event.target.value }
                                    : { ...item, resultNote: event.target.value }
                                  : item,
                              ),
                            )
                          }
                        />
                      </label>
                    ) : null}
                    {ownCard ? (
                      <div className="head-actions">
                        <button type="button" className="btn quiet" onClick={() => moveTask(tab, index, -1)}>
                          Up
                        </button>
                        <button type="button" className="btn quiet" onClick={() => moveTask(tab, index, 1)}>
                          Down
                        </button>
                        <button
                          type="button"
                          className="btn quiet"
                          onClick={() => updateTasks(tab, tasks.filter((item) => item.id !== task.id))}
                        >
                          Remove
                        </button>
                      </div>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
          {adsWorkflow && (draft.activeAds?.length ?? 0) > 0 ? (
            <div className="report-active-ads">
              <p className="report-active-ads-kicker">
                Active Ads · {(draft.activeAds ?? []).filter((ad) => ad.status === "running").length} running
              </p>
              {(draft.activeAds ?? []).map((ad) => (
                <div key={ad.id} className="report-active-ad">
                  <strong className={hasKhmer(ad.title) ? "km" : undefined}>{ad.title}</strong>
                  <div className="report-task-top">
                    <span className={`showroom-pill pill-${ad.showroom}`}>{showroomLabel(ad.showroom)}</span>
                    <span className="quiet">
                      {ad.objective} · {ad.platform} · {ad.format}
                    </span>
                  </div>
                  <div className="report-active-ad-meta">
                    <span className="quiet">{ad.startDate ? `Started ${startedDayLabel(ad.startDate)}` : "Started"}</span>
                    {runningDayCount(ad.startDate, date) > 0 ? <span className="report-day-pill">Day {runningDayCount(ad.startDate, date)}</span> : null}
                    <span className={`report-running-pill status-${ad.status}`}>
                      {ad.status === "running" ? <i aria-hidden="true" /> : null}
                      {ad.status === "running" ? "Running" : ad.status === "paused" ? "Paused" : "Ended"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
          <footer className="report-sheet-stamp">
            <span className="report-sheet-rule" aria-hidden="true" />
            <span>
              {(tab === "morning" ? draft.morningSubmittedAt : draft.eveningSubmittedAt)
                ? `Submitted ${phnomPenhStamp(tab === "morning" ? draft.morningSubmittedAt : draft.eveningSubmittedAt)}`
                : "Draft · not submitted"}
            </span>
          </footer>
        </article>

        {ownCard && adsWorkflow ? (
          <div className="report-quick">
            <label>
              Showroom
              <select value={otherShowroom} onChange={(event) => setOtherShowroom(event.target.value as ReportShowroom)}>
                <option value="lph">LP Home</option>
                <option value="lpl">Limperial Luxury</option>
                <option value="other">Other</option>
              </select>
            </label>
            <div className="report-quick-chips">
              {ADS_QUICK_TASKS.map((title) => (
                <button
                  key={title}
                  type="button"
                  className="chip"
                  onClick={() => {
                    if (title === "Publish posts") openPicker(tab, "publish");
                    else if (title === "Launch / boost campaign") openPicker(tab, "boost");
                    else addQuickTask(title);
                  }}
                >
                  {title}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {adsWorkflow ? (
          <section className="report-ads-editor">
            <div className="panel-head">
              <div>
                <h3>Active Ads</h3>
                {carriedFrom ? <p className="quiet">{carriedOverLabel(carriedFrom, date)}</p> : null}
              </div>
              {ownCard ? (
                <button
                  type="button"
                  className="btn"
                  onClick={() =>
                    setDraft((current) => ({
                      ...current,
                      activeAds: [
                        ...(current.activeAds ?? []),
                        {
                          id: newAdId(),
                          title: "",
                          showroom: otherShowroom === "lpl" ? "lpl" : "lph",
                          objective: "Message",
                          platform: "Facebook",
                          format: "Video",
                          startDate: date,
                          status: "running",
                        },
                      ],
                    }))
                  }
                >
                  + Add active ad
                </button>
              ) : null}
            </div>
            {(draft.activeAds ?? []).length === 0 ? <p className="quiet">No active ads yet.</p> : null}
            {(draft.activeAds ?? []).map((ad, index) => (
              <div key={ad.id} className="report-ad-row">
                <label>
                  Title
                  <input
                    value={ad.title}
                    disabled={!ownCard}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        activeAds: (current.activeAds ?? []).map((item, itemIndex) => (itemIndex === index ? { ...item, title: event.target.value } : item)),
                      }))
                    }
                  />
                </label>
                <label>
                  Showroom
                  <select
                    value={ad.showroom}
                    disabled={!ownCard}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        activeAds: (current.activeAds ?? []).map((item, itemIndex) =>
                          itemIndex === index ? { ...item, showroom: event.target.value === "lpl" ? "lpl" : "lph" } : item,
                        ),
                      }))
                    }
                  >
                    <option value="lpl">Limperial Luxury</option>
                    <option value="lph">LP Home</option>
                  </select>
                </label>
                <label>
                  Objective
                  <select
                    value={ad.objective}
                    disabled={!ownCard}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        activeAds: (current.activeAds ?? []).map((item, itemIndex) => (itemIndex === index ? { ...item, objective: event.target.value } : item)),
                      }))
                    }
                  >
                    {AD_OBJECTIVES.map((objective) => (
                      <option key={objective}>{objective}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Platform
                  <select
                    value={ad.platform}
                    disabled={!ownCard}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        activeAds: (current.activeAds ?? []).map((item, itemIndex) => (itemIndex === index ? { ...item, platform: event.target.value } : item)),
                      }))
                    }
                  >
                    {AD_PLATFORMS.map((platform) => (
                      <option key={platform}>{platform}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Type / Format
                  <select
                    value={ad.format}
                    disabled={!ownCard}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        activeAds: (current.activeAds ?? []).map((item, itemIndex) => (itemIndex === index ? { ...item, format: event.target.value } : item)),
                      }))
                    }
                  >
                    {AD_FORMATS.map((format) => (
                      <option key={format}>{format}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Start date
                  <input
                    type="date"
                    value={ad.startDate}
                    disabled={!ownCard}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        activeAds: (current.activeAds ?? []).map((item, itemIndex) => (itemIndex === index ? { ...item, startDate: event.target.value } : item)),
                      }))
                    }
                  />
                  {runningDayCount(ad.startDate, date) > 0 ? <span className="report-day-pill">Day {runningDayCount(ad.startDate, date)}</span> : null}
                </label>
                <label>
                  Status
                  <select
                    value={ad.status}
                    disabled={!ownCard}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        activeAds: (current.activeAds ?? []).map((item, itemIndex) =>
                          itemIndex === index
                            ? { ...item, status: event.target.value === "paused" || event.target.value === "ended" ? event.target.value : "running" }
                            : item,
                        ),
                      }))
                    }
                  >
                    {AD_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status === "running" ? "Running" : status === "paused" ? "Paused" : "Ended"}
                      </option>
                    ))}
                  </select>
                </label>
                {ownCard ? (
                  <button
                    type="button"
                    className="btn quiet"
                    onClick={() =>
                      setDraft((current) => ({
                        ...current,
                        activeAds: (current.activeAds ?? []).filter((_, itemIndex) => itemIndex !== index),
                      }))
                    }
                  >
                    Delete
                  </button>
                ) : null}
              </div>
            ))}
          </section>
        ) : null}

        {ownCard ? (
          <div className="report-actions">
            {adsWorkflow ? (
              <>
                <button type="button" className="btn primary" onClick={() => setOtherOpen(tab)}>
                  + Add task
                </button>
                <button type="button" className="btn quiet" onClick={() => openPicker(tab)}>
                  + Pick from Calendar
                </button>
              </>
            ) : (
              <>
                <button type="button" className="btn" onClick={() => openPicker(tab)}>
                  + Pick from Calendar
                </button>
                <button type="button" className="btn" onClick={() => setOtherOpen(tab)}>
                  {tab === "morning" ? "+ Add other task" : "+ Add other unplanned task"}
                </button>
              </>
            )}
            <button type="button" className="btn quiet" disabled={busy} onClick={() => void persist(null)}>
              Save draft
            </button>
            <button type="button" className="btn" disabled={busy} onClick={() => void submitAndExport("save")}>
              Save PNG
            </button>
            <button type="button" className="btn primary" disabled={busy} onClick={() => void submitAndExport("copy")}>
              {(tab === "morning" ? draft.morningSubmittedAt : draft.eveningSubmittedAt) ? "Save & Copy image" : "Submit & Copy image"}
            </button>
          </div>
        ) : (
          <div className="report-actions">
            <button type="button" className="btn" disabled={busy} onClick={() => void submitAndExport("save")}>
              Save PNG
            </button>
            <button type="button" className="btn primary" disabled={busy} onClick={() => void submitAndExport("copy")}>
              Copy image
            </button>
          </div>
        )}
      </section>

      {admin
        ? members
            .filter((member) => member.email !== selectedEmail)
            .map((member) => {
              const report = dayReports.find((item) => item.ownerEmail === member.email);
              return (
                <button key={member.email} type="button" className="report-collapsed" onClick={() => setSelectedEmail(member.email)}>
                  <strong>{canonicalName(member.email, member.name)}</strong>
                  <span>
                    Morning {morningIsSubmitted(report) ? "✓" : "Pending"} · Evening {eveningIsSubmitted(report) ? "✓" : "Pending"}
                  </span>
                </button>
              );
            })
        : null}

      <section className="panel">
        <h2>Past reports</h2>
        {past.length === 0 ? <p className="quiet">No earlier reports yet.</p> : null}
        <div className="report-past">
          {past.map((report) => (
            <button key={report.date} type="button" className="report-collapsed" onClick={() => setDate(report.date)}>
              <strong>{longDate(report.date)}</strong>
              <span>
                Morning {morningIsSubmitted(report) ? "submitted" : "draft"} · Evening {eveningIsSubmitted(report) ? "submitted" : "draft"}
              </span>
            </button>
          ))}
        </div>
      </section>

      {pickMode ? (
        <div className="name-modal" onMouseDown={() => closePicker()}>
          <div className="name-card report-picker" onMouseDown={(event) => event.stopPropagation()}>
            <h2>{pickIntent === "publish" ? "Pick post to publish" : pickIntent === "boost" ? "Pick post to boost" : "Pick from Calendar"}</h2>
            <div className="report-tabs">
              {(["all", "lpl", "lph"] as const).map((filter) => (
                <button key={filter} type="button" className={pickFilter === filter ? "btn primary" : "btn"} onClick={() => setPickFilter(filter)}>
                  {filter === "all" ? "All" : showroomLabel(filter)}
                </button>
              ))}
            </div>
            <label>
              Search
              <input value={pickQuery} onChange={(event) => setPickQuery(event.target.value)} />
            </label>
            <div className="report-pick-list">
              {visiblePicks.map((pick) => (
                <button key={pick.id} type="button" className={pickIntent === "boost" && pick.boost ? "report-pick boost" : "report-pick"} onClick={() => addPick(pick)}>
                  <span className={`showroom-pill pill-${pick.showroom}`}>{showroomLabel(pick.showroom)}</span>
                  <span>{badgeDate(pick.postDate)}</span>
                  <span>{pick.format}</span>
                  {pickIntent === "boost" && pick.boost ? <span className="report-day-pill">Planned boost</span> : null}
                  <strong>{pick.title}</strong>
                </button>
              ))}
            </div>
            {pickIntent ? (
              <button type="button" className="btn quiet" onClick={() => addWithoutCalendar()}>
                Add without calendar post
              </button>
            ) : null}
            <button type="button" className="btn" onClick={() => closePicker()}>
              Close
            </button>
          </div>
        </div>
      ) : null}

      {boostCustomOpen ? (
        <div className="name-modal" onMouseDown={() => setBoostCustomOpen(false)}>
          <form
            className="name-card"
            onMouseDown={(event) => event.stopPropagation()}
            onSubmit={(event) => {
              event.preventDefault();
              addCustomBoost();
            }}
          >
            <h2>Add boost without calendar post</h2>
            <label>
              Title
              <input value={boostCustomTitle} onChange={(event) => setBoostCustomTitle(event.target.value)} required />
            </label>
            <label>
              Showroom
              <select value={boostCustomShowroom} onChange={(event) => setBoostCustomShowroom(event.target.value === "lpl" ? "lpl" : "lph")}>
                <option value="lpl">Limperial Luxury</option>
                <option value="lph">LP Home</option>
              </select>
            </label>
            <button className="btn primary" type="submit">
              Add boost
            </button>
          </form>
        </div>
      ) : null}

      {otherOpen ? (
        <div className="name-modal" onMouseDown={() => setOtherOpen(null)}>
          <form
            className="name-card"
            onMouseDown={(event) => event.stopPropagation()}
            onSubmit={(event) => {
              event.preventDefault();
              addOther(otherOpen);
            }}
          >
            <h2>{adsWorkflow ? "Add task" : otherOpen === "morning" ? "Add other task" : "Add unplanned task"}</h2>
            <label>
              Title
              <input value={otherTitle} onChange={(event) => setOtherTitle(event.target.value)} required />
            </label>
            <label>
              Showroom
              <select value={otherShowroom} onChange={(event) => setOtherShowroom(event.target.value as ReportShowroom)}>
                <option value="lpl">Limperial Luxury</option>
                <option value="lph">LP Home</option>
                <option value="other">Other</option>
              </select>
            </label>
            <label>
              Note
              <input value={otherNote} onChange={(event) => setOtherNote(event.target.value)} />
            </label>
            <button className="btn primary" type="submit">
              Add task
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
