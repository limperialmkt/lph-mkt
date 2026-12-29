"use client";

import { useEffect, useRef, useState } from "react";
import { BRANDS, briefShowroomLabel, type BrandId, type BriefShowroom } from "../lib/model";
import { apiFetch } from "../lib/client-api";
import { readEditorName, writeEditorName } from "../lib/editor";
import { signOut, updateProfile } from "firebase/auth";
import { getFirebaseAuth } from "../lib/firebase";
import { appPath, goHome } from "../lib/paths";
import { saveMemberProfile } from "../lib/report-store";
import { touchPresence } from "../lib/store";
import { LiveBar, presenceClientId } from "./live-bar";

type Section = "overview" | "brief" | "calendar" | "reports";

type SearchHit = {
  posts: { id: string; monthId: string; postDate: string; title: string; theme: string }[];
  briefs: { date: string; title: string; summary: string; showroom: BriefShowroom }[];
};

export function CommandShell({
  brand,
  section,
  children,
}: {
  brand: BrandId;
  section: Section;
  children: React.ReactNode;
}) {
  const [navOpen, setNavOpen] = useState(false);
  const [switchOpen, setSwitchOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [nameOpen, setNameOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileSwitch, setMobileSwitch] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setName(readEditorName());
    setEmail(getFirebaseAuth().currentUser?.email ?? "");
    const onName = () => setName(readEditorName());
    const onEdit = () => setNameOpen(true);
    window.addEventListener("lph-name", onName);
    window.addEventListener("lph-edit-name", onEdit);
    return () => {
      window.removeEventListener("lph-name", onName);
      window.removeEventListener("lph-edit-name", onEdit);
    };
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setHits(null);
      return;
    }
    const timer = window.setTimeout(() => {
      void apiFetch(`/api/search?brand=${brand}&q=${encodeURIComponent(q)}`)
        .then(async (response) => {
          if (response.status === 401) {
            goHome();
            return;
          }
          if (!response.ok) return;
          setHits((await response.json()) as SearchHit);
        })
        .catch(() => undefined);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [brand, query]);

  function sectionHref(id: BrandId, target: Section): string {
    if (target === "brief") return appPath(`/${id}/brief/`);
    if (target === "calendar") return appPath(`/${id}/calendar/`);
    if (target === "reports") return appPath(`/${id}/reports/`);
    return appPath(`/${id}/`);
  }

  async function signOutNow() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await touchPresence({
        clientId: presenceClientId(),
        name,
        showroom: brand,
        section,
        offline: true,
      }).catch(() => undefined);
      await signOut(getFirebaseAuth());
      goHome();
    } catch {
      setSigningOut(false);
    }
  }

  const showroom = BRANDS[brand];

  return (
    <div className={navOpen ? "app-frame nav-open" : "app-frame"} data-showroom={brand} data-section={section}>
      <aside className="sidebar">
        <div className="switcher">
          <button type="button" className="switcher-btn" aria-expanded={switchOpen} onClick={() => setSwitchOpen((open) => !open)}>
            <span className="switch-mark" aria-hidden="true" />
            <span>
              <small>Showroom</small>
              {showroom.name}
            </span>
          </button>
          {switchOpen ? (
            <div className="switcher-menu" role="listbox" aria-label="Showrooms">
              {(Object.keys(BRANDS) as BrandId[]).map((id) => (
                <a key={id} href={sectionHref(id, section)} aria-current={id === brand ? "true" : undefined} onClick={() => setSwitchOpen(false)}>
                  {BRANDS[id].name}
                </a>
              ))}
            </div>
          ) : null}
        </div>
        <nav className="side-nav" aria-label="Sections">
          <a href={appPath(`/${brand}/`)} aria-current={section === "overview" ? "page" : undefined} onClick={() => setNavOpen(false)}>
            Overview
          </a>
          <a href={appPath(`/${brand}/brief/`)} aria-current={section === "brief" ? "page" : undefined} onClick={() => setNavOpen(false)}>
            Morning Brief
          </a>
          <a href={appPath(`/${brand}/calendar/`)} aria-current={section === "calendar" ? "page" : undefined} onClick={() => setNavOpen(false)}>
            Content Calendar
          </a>
          <a href={appPath(`/${brand}/reports/`)} aria-current={section === "reports" ? "page" : undefined} onClick={() => setNavOpen(false)}>
            Reports
          </a>
        </nav>
        <button type="button" className="side-lock" onClick={() => void signOutNow()}>
          Sign out
        </button>
      </aside>
      {navOpen ? <button type="button" className="nav-scrim" aria-label="Close menu" onClick={() => setNavOpen(false)} /> : null}
      <div className="stage">
        <header className="topbar">
          <div className="mobile-switch">
            <button type="button" className="mobile-switch-btn" aria-expanded={mobileSwitch} onClick={() => setMobileSwitch((open) => !open)}>
              <span className="switch-mark" aria-hidden="true" />
              <span>{showroom.name}</span>
            </button>
            {mobileSwitch ? (
              <div className="switcher-menu" role="listbox" aria-label="Showrooms">
                {(Object.keys(BRANDS) as BrandId[]).map((id) => (
                  <a key={id} href={sectionHref(id, section)} aria-current={id === brand ? "true" : undefined} onClick={() => setMobileSwitch(false)}>
                    {BRANDS[id].name}
                  </a>
                ))}
              </div>
            ) : null}
          </div>
          <strong className="mobile-section">{section === "brief" ? "Brief" : section === "calendar" ? "Calendar" : section === "reports" ? "Reports" : "Overview"}</strong>
          <button type="button" className="nav-toggle" aria-label="Open menu" onClick={() => setNavOpen(true)}>
            Menu
          </button>
          <button type="button" className="icon-btn search-toggle" aria-label="Search" aria-expanded={searchOpen} onClick={() => setSearchOpen((open) => !open)}>
            <span className="sr">Search</span>
          </button>
          <div className={searchOpen ? "search-wrap open" : "search-wrap"}>
            <input
              ref={searchRef}
              value={query}
              placeholder="Search anything..."
              aria-label="Search anything"
              onChange={(event) => setQuery(event.target.value)}
            />
            <kbd>Ctrl K</kbd>
            {hits ? (
              <div className="search-results">
                {hits.posts.length === 0 && hits.briefs.length === 0 ? <p>No matches.</p> : null}
                {hits.posts.map((post) => (
                  <a key={post.id} href={appPath(`/${brand}/calendar/?month=${encodeURIComponent(post.monthId)}&post=${encodeURIComponent(post.id)}`)}>
                    <small>Content Calendar</small>
                    {post.title}
                  </a>
                ))}
                {hits.briefs.map((item) => (
                  <a key={`${item.date}-${item.title}`} href={appPath(`/${brand}/brief/?date=${item.date}`)}>
                    <small>Morning Brief · {briefShowroomLabel(item.showroom)}</small>
                    {item.title}
                  </a>
                ))}
              </div>
            ) : null}
          </div>
          <LiveBar brand={brand} section={section} name={name} />
          <button type="button" className="name-pill" onClick={() => setNameOpen(true)}>
            {name || "Your name"}
          </button>
        </header>
        <div className="stage-body">{children}</div>
        <nav className="bottom-nav" aria-label="Sections">
          <a href={appPath(`/${brand}/`)} aria-current={section === "overview" ? "page" : undefined}><span aria-hidden="true">▦</span>Overview</a>
          <a href={appPath(`/${brand}/brief/`)} aria-current={section === "brief" ? "page" : undefined}><span aria-hidden="true">☰</span>Brief</a>
          <a href={appPath(`/${brand}/calendar/`)} aria-current={section === "calendar" ? "page" : undefined}><span aria-hidden="true">▣</span>Calendar</a>
          <a href={appPath(`/${brand}/reports/`)} aria-current={section === "reports" ? "page" : undefined}><span aria-hidden="true">▤</span>Reports</a>
        </nav>
      </div>
      {nameOpen ? (
        <div className="name-modal" onMouseDown={() => setNameOpen(false)}>
          <form
            className="name-card account-card"
            onMouseDown={(event) => event.stopPropagation()}
            onSubmit={(event) => {
              event.preventDefault();
              const field = new FormData(event.currentTarget).get("editor");
              const saved = writeEditorName(typeof field === "string" ? field : "");
              if (!saved) return;
              setName(saved);
              const user = getFirebaseAuth().currentUser;
              if (user && user.displayName !== saved) {
                void updateProfile(user, { displayName: saved }).catch(() => undefined);
              }
              void saveMemberProfile(saved).catch(() => undefined);
              setNameOpen(false);
            }}
          >
            <h2>Your name</h2>
            <p>Shown on comments and edits, and remembered in this browser.</p>
            {email ? (
              <p className="account-email">
                Signed in as <strong>{email}</strong>
              </p>
            ) : null}
            <label htmlFor="editor">Name</label>
            <input id="editor" name="editor" defaultValue={name} maxLength={60} required autoFocus />
            <button className="btn primary" type="submit">
              Continue
            </button>
            <div className="account-signout">
              <button className="btn" type="button" onClick={() => void signOutNow()} disabled={signingOut}>
                {signingOut ? "Signing out…" : "Sign out"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
