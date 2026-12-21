"use client";

import { useEffect, useState } from "react";
import { AuthGate } from "../../../components/auth-gate";
import { apiFetch } from "../../../lib/client-api";
import { getFirebaseAuth } from "../../../lib/firebase";
import { isMetaSyncAdmin } from "../../../lib/meta-admin";
import { BRANDS, type BrandId } from "../../../lib/model";
import { appPath } from "../../../lib/paths";
import type { PerfSnapshot } from "../../../lib/performance-data";

function SyncScreen() {
  const email = getFirebaseAuth().currentUser?.email ?? "";
  const allowed = isMetaSyncAdmin(email);
  const [drafts, setDrafts] = useState<Record<BrandId, string>>({ lpl: "", lph: "" });
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState<BrandId | "">("");

  useEffect(() => {
    if (!allowed) return;
    let cancelled = false;
    void Promise.all(
      (Object.keys(BRANDS) as BrandId[]).map(async (brand) => {
        const response = await apiFetch(`/api/performance?showroom=${brand}`);
        const data = (await response.json().catch(() => ({}))) as { snapshot?: PerfSnapshot };
        return [brand, data.snapshot ? JSON.stringify(data.snapshot, null, 2) : ""] as const;
      }),
    )
      .then((rows) => {
        if (cancelled) return;
        setDrafts({
          lpl: rows.find((row) => row[0] === "lpl")?.[1] ?? "",
          lph: rows.find((row) => row[0] === "lph")?.[1] ?? "",
        });
      })
      .catch((caught: unknown) => {
        if (!cancelled) setError(caught instanceof Error ? caught.message : "Could not load the current snapshots.");
      });
    return () => {
      cancelled = true;
    };
  }, [allowed]);

  async function save(brand: BrandId) {
    setSaving(brand);
    setError("");
    setStatus("");
    try {
      const snapshot = JSON.parse(drafts[brand]) as unknown;
      const response = await apiFetch("/api/performance", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ showroom: brand, actorName: "Meta sync", snapshot }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string; snapshot?: PerfSnapshot };
      if (!response.ok || !data.snapshot) throw new Error(data.error || "Could not save that snapshot.");
      setDrafts((current) => ({ ...current, [brand]: JSON.stringify(data.snapshot, null, 2) }));
      setStatus(`Saved ${BRANDS[brand].name}.`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save that snapshot.");
    } finally {
      setSaving("");
    }
  }

  if (!allowed) {
    return (
      <main className="gate">
        <div className="gate-card">
          <p className="eyebrow">LPH-Marketing</p>
          <h1>That page is not here</h1>
          <p>
            <a href={appPath("/lpl/")}>Open Limperial Luxury</a>
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="page" style={{ maxWidth: 960, margin: "2rem auto", padding: "0 1rem" }}>
      <div className="page-head">
        <div>
          <h1>Meta performance sync</h1>
          <p className="lede">Admin-only daily snapshot writer. This page is not linked from the team app.</p>
        </div>
      </div>
      {error ? <p className="banner">{error}</p> : null}
      {status ? <p className="quiet">{status}</p> : null}
      {(Object.keys(BRANDS) as BrandId[]).map((brand) => (
        <form
          key={brand}
          className="panel"
          onSubmit={(event) => {
            event.preventDefault();
            void save(brand);
          }}
        >
          <h2>{BRANDS[brand].name}</h2>
          <label>
            Snapshot JSON
            <textarea
              rows={16}
              value={drafts[brand]}
              onChange={(event) => setDrafts((current) => ({ ...current, [brand]: event.target.value }))}
            />
          </label>
          <button className="btn primary" type="submit" disabled={saving === brand}>
            {saving === brand ? "Saving…" : `Save ${BRANDS[brand].name}`}
          </button>
        </form>
      ))}
    </main>
  );
}

export default function MetaSyncPage() {
  return (
    <AuthGate nextPath="/sync/meta/">
      <SyncScreen />
    </AuthGate>
  );
}
