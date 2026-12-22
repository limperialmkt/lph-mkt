"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { apiFetch } from "../lib/client-api";
import { BRANDS, type BrandId } from "../lib/model";
import { watchLiveChanges } from "../lib/store";

type Section = "overview" | "brief" | "calendar" | "reports";
type Person = { name: string; showroom: string; section: string };
type TeamEvent = { id: string; kind: "access" | "edit"; actorName: string; showroom: string; summary: string; createdAt: string };

const SECTION_LABEL: Record<Section, string> = {
  overview: "Overview",
  brief: "Morning Brief",
  calendar: "Content Calendar",
  reports: "Reports",
};

export function presenceClientId(): string {
  const key = "lph-presence-id";
  const existing = sessionStorage.getItem(key);
  if (existing) return existing;
  const created = crypto.randomUUID();
  sessionStorage.setItem(key, created);
  return created;
}

function placeFor(person: Person): string {
  const showroom = person.showroom === "lpl" || person.showroom === "lph" ? BRANDS[person.showroom].name : "Showroom";
  const section = person.section === "overview" || person.section === "brief" || person.section === "calendar" || person.section === "reports" ? SECTION_LABEL[person.section] : "Overview";
  return `${showroom} · ${section}`;
}

function when(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Phnom_Penh",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function layerRoot(): HTMLElement {
  return document.querySelector(".app-frame") ?? document.body;
}

function roomLabel(showroom: string): string {
  if (showroom === "lpl" || showroom === "lph") return BRANDS[showroom].name;
  if (showroom === "both") return "Morning Brief";
  return "Access";
}

export function LiveBar({ brand, section, name }: { brand: BrandId; section: Section; name: string }) {
  const [people, setPeople] = useState<Person[]>([]);
  const [openPresence, setOpenPresence] = useState(false);
  const [openActivity, setOpenActivity] = useState(false);
  const [events, setEvents] = useState<TeamEvent[]>([]);
  const [room, setRoom] = useState("");
  const [kind, setKind] = useState("");
  const [pill, setPill] = useState(false);
  const quiet = useRef(false);
  const presenceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onRemote = () => {
      if (!quiet.current) {
        setPill(true);
        window.setTimeout(() => setPill(false), 4000);
      }
      quiet.current = false;
    };
    const stop = watchLiveChanges(() => {
      window.dispatchEvent(new Event("lph-remote"));
      onRemote();
    });
    const onLocal = () => {
      quiet.current = true;
    };
    window.addEventListener("lph-local-change", onLocal);
    return () => {
      stop();
      window.removeEventListener("lph-local-change", onLocal);
    };
  }, []);

  useEffect(() => {
    let timer = 0;
    let ticket = 0;
    const send = async (offline = false) => {
      const id = presenceClientId();
      if (!name && !offline) return;
      const mine = ++ticket;
      try {
        const response = await apiFetch("/api/presence", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ clientId: id, name, showroom: brand, section, offline }),
        });
        if (!response.ok || mine !== ticket) return;
        const data = (await response.json()) as { people?: Person[] };
        if (!offline && data.people && mine === ticket) setPeople(data.people);
      } catch {
        // Presence comes back on the next heartbeat.
      }
    };
    const beat = () => {
      if (document.visibilityState === "visible") void send(false);
    };
    const leave = () => {
      void send(true);
    };
    beat();
    timer = window.setInterval(beat, 18000);
    document.addEventListener("visibilitychange", beat);
    window.addEventListener("pagehide", leave);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", beat);
      window.removeEventListener("pagehide", leave);
    };
  }, [brand, section, name]);

  useEffect(() => {
    if (!openPresence) return;
    const close = (event: MouseEvent) => {
      if (!presenceRef.current?.contains(event.target as Node)) setOpenPresence(false);
    };
    window.addEventListener("mousedown", close);
    return () => window.removeEventListener("mousedown", close);
  }, [openPresence]);

  useEffect(() => {
    if (!openActivity) return;
    const load = () => {
      const params = new URLSearchParams();
      if (room) params.set("showroom", room);
      if (kind) params.set("kind", kind);
      void apiFetch(`/api/activity?${params.toString()}`)
        .then(async (response) => {
          if (!response.ok) return;
          const data = (await response.json()) as { events?: TeamEvent[] };
          setEvents(data.events ?? []);
        })
        .catch(() => undefined);
    };
    load();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, 8000);
    window.addEventListener("lph-remote", load);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("lph-remote", load);
    };
  }, [openActivity, room, kind]);

  return (
    <>
      <div className="live-tools">
        <div className="presence" ref={presenceRef}>
          <button
            type="button"
            className="presence-btn"
            aria-expanded={openPresence}
            aria-label={`Online now, ${people.length}`}
            onClick={() => {
              setOpenPresence((open) => !open);
              setOpenActivity(false);
            }}
          >
            <span className="presence-dot" aria-hidden="true" />
            {people.length}
          </button>
          {openPresence ? (
            <div className="live-pop" role="dialog" aria-label="Online now">
              <strong>Online now</strong>
              {people.length === 0 ? <p>No one is here yet.</p> : null}
              <ul>
                {people.map((person) => (
                  <li key={person.name}>
                    <b>{person.name}</b>
                    <small>{placeFor(person)}</small>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
        <button
          type="button"
          className="activity-btn"
          onClick={() => {
            setOpenActivity(true);
            setOpenPresence(false);
          }}
        >
          Activity
        </button>
      </div>
      {pill ? createPortal(<p className="sync-pill">Updated just now</p>, layerRoot()) : null}
      {openActivity
        ? createPortal(
            <div className="activity-backdrop" onMouseDown={() => setOpenActivity(false)}>
          <aside className="activity-sheet" role="dialog" aria-label="Activity and access log" onMouseDown={(event) => event.stopPropagation()}>
            <div className="drawer-top">
              <h2>Activity</h2>
              <button type="button" className="btn quiet" onClick={() => setOpenActivity(false)}>
                Close
              </button>
            </div>
            <p className="quiet">Sign-ins and edits across the team.</p>
            <div className="activity-filters">
              <label>
                Showroom
                <select value={room} onChange={(event) => setRoom(event.target.value)}>
                  <option value="">All showrooms</option>
                  <option value="lpl">Limperial Luxury</option>
                  <option value="lph">LP Home</option>
                </select>
              </label>
              <div className="head-actions" role="group" aria-label="Activity type">
                {[
                  ["", "All"],
                  ["access", "Access"],
                  ["edit", "Edits"],
                ].map(([value, label]) => (
                  <button key={value || "all"} type="button" className={kind === value ? "btn primary" : "btn"} onClick={() => setKind(value)}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            {events.length === 0 ? <p>No activity yet.</p> : null}
            <ol className="activity-log">
              {events.map((event) => (
                <li key={event.id}>
                  <b>{event.actorName}</b>
                  <span>{event.summary}</span>
                  <small>
                    {roomLabel(event.showroom)} · {when(event.createdAt)}
                  </small>
                </li>
              ))}
            </ol>
          </aside>
            </div>,
            layerRoot(),
          )
        : null}
    </>
  );
}
