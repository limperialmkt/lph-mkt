"use client";

import { useEffect } from "react";
import { AuthGate } from "../components/auth-gate";
import { GateBrand } from "../components/gate-brand";
import { goTo } from "../lib/paths";

function HomeRedirect() {
  useEffect(() => {
    const stored = sessionStorage.getItem("lph-spa-redirect");
    if (stored) {
      sessionStorage.removeItem("lph-spa-redirect");
      window.location.replace(stored);
      return;
    }
    goTo("/lpl/");
  }, []);
  return (
    <main className="gate">
      <div className="gate-card">
        <GateBrand />
        <h1>Opening Limperial Luxury</h1>
        <div className="gate-progress" aria-hidden="true">
          <span />
        </div>
      </div>
    </main>
  );
}

export default function HomePage() {
  return (
    <AuthGate nextPath="/lpl/">
      <HomeRedirect />
    </AuthGate>
  );
}
