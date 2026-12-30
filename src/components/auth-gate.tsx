"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { GateBrand } from "./gate-brand";
import { GateForm } from "./gate-form";
import { firebaseConfigured, getFirebaseAuth } from "../lib/firebase";
import { ensureSeed } from "../lib/store";
import { appPath } from "../lib/paths";

export function AuthGate({
  nextPath,
  children,
}: {
  nextPath: string;
  children: React.ReactNode;
}) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!firebaseConfigured()) {
      setReady(true);
      return;
    }
    const stop = onAuthStateChanged(getFirebaseAuth(), (next) => {
      setUser(next);
      if (!next) {
        setReady(true);
        return;
      }
      void ensureSeed()
        .catch((caught: unknown) => {
          setError(caught instanceof Error ? caught.message : "Could not open the live calendar.");
        })
        .finally(() => setReady(true));
    });
    return () => stop();
  }, []);

  if (!firebaseConfigured()) {
    return (
      <main className="gate">
        <div className="gate-card">
          <GateBrand />
          <h1>Firebase is not configured</h1>
          <p>Add the Firebase web config from `.env.example` before building or opening this app.</p>
        </div>
      </main>
    );
  }

  if (!ready) {
    return (
      <main className="gate">
        <div className="gate-card">
          <GateBrand />
          <h1>Marketing Command Center</h1>
          <p>Just a moment...</p>
          <div className="gate-progress" aria-hidden="true">
            <span />
          </div>
        </div>
      </main>
    );
  }

  if (!user) return <GateForm nextPath={nextPath} />;
  if (error) {
    return (
      <main className="gate">
        <div className="gate-card">
          <GateBrand />
          <h1>Could not open live data</h1>
          <p>{error}</p>
          <p>
            <a href={appPath(nextPath)}>Try again</a>
          </p>
        </div>
      </main>
    );
  }
  return <>{children}</>;
}
