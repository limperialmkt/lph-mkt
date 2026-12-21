"use client";

import { useEffect } from "react";
import { appPath } from "../lib/paths";

export default function NotFound() {
  useEffect(() => {
    const path = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    sessionStorage.setItem("lph-spa-redirect", path);
    window.location.replace(appPath("/"));
  }, []);
  return (
    <main className="gate">
      <p className="eyebrow">LPH-Marketing</p>
      <h1>Opening LPH-Marketing</h1>
      <p>
        <a href={appPath("/lpl/")}>Open Limperial Luxury</a>
      </p>
    </main>
  );
}
