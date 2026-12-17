"use client";

import { useState } from "react";
import { writeEditorName } from "../lib/editor";

export function GateForm({ nextPath }: { nextPath: string }) {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password, name }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(data.error || "That password isn't right.");
        return;
      }
      writeEditorName(name);
      window.location.href = nextPath;
    } catch {
      setError("Could not reach LPH-Marketing.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="gate">
      <div className="gate-preview" aria-hidden="true">
        <div className="gate-side" />
        <div className="gate-stage">
          <div className="gate-metrics">
            <span />
            <span />
            <span />
            <span />
          </div>
          <div className="gate-panel" />
          <div className="gate-panel short" />
        </div>
      </div>
      <form className="gate-card" onSubmit={submit}>
        <p className="eyebrow">LPH-Marketing</p>
        <h1>Welcome back</h1>
        <p>Sign in to the showroom command center.</p>
        <label htmlFor="name">Name</label>
        <input id="name" name="name" autoComplete="name" value={name} maxLength={60} onChange={(event) => setName(event.target.value)} required />
        <label htmlFor="password">Password</label>
        <div className="password-row">
          <input
            id="password"
            type={show ? "text" : "password"}
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          <button type="button" className="btn quiet" onClick={() => setShow((value) => !value)}>
            {show ? "Hide" : "Show"}
          </button>
        </div>
        {error ? <p className="form-error">{error}</p> : null}
        <button className="btn primary gate-submit" type="submit" disabled={pending}>
          {pending ? "Checking…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
