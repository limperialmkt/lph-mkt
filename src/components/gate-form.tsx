"use client";

import { useState } from "react";
import { signInWithEmailAndPassword, updateProfile } from "firebase/auth";
import { writeEditorName } from "../lib/editor";
import { getFirebaseAuth } from "../lib/firebase";
import { goTo } from "../lib/paths";
import { saveMemberProfile } from "../lib/report-store";
import { recordSignIn } from "../lib/store";
import { GateBrand } from "./gate-brand";

function authMessage(error: unknown): string {
  const code = typeof error === "object" && error && "code" in error ? String((error as { code: string }).code) : "";
  if (code.includes("invalid-credential") || code.includes("wrong-password") || code.includes("user-not-found")) {
    return "That email or password isn't right.";
  }
  if (code.includes("invalid-email")) return "Enter a valid email address.";
  if (code.includes("too-many-requests")) return "Too many attempts. Wait a few minutes.";
  return "Could not sign in.";
}

export function GateForm({ nextPath }: { nextPath: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const auth = getFirebaseAuth();
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      const saved = writeEditorName(name);
      if (!saved) {
        setError("Add your name.");
        return;
      }
      if (credential.user.displayName !== saved) {
        await updateProfile(credential.user, { displayName: saved }).catch(() => undefined);
      }
      await saveMemberProfile(saved).catch(() => undefined);
      await recordSignIn(saved).catch(() => undefined);
      goTo(nextPath);
    } catch (caught) {
      setError(authMessage(caught));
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
        <GateBrand />
        <h1>Welcome back</h1>
        <p>Sign in with your company email to open the Marketing Command Center.</p>
        <label htmlFor="name">Name</label>
        <input id="name" name="name" autoComplete="name" value={name} maxLength={60} onChange={(event) => setName(event.target.value)} required />
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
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
            minLength={6}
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
