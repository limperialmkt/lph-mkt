"use client";

import { Suspense, useEffect, useState } from "react";
import { notFound, useParams, useSearchParams } from "next/navigation";
import { AuthGate } from "../../../components/auth-gate";
import { CalendarApp } from "../../../components/calendar-app";
import { CommandShell } from "../../../components/command-shell";
import { isBrand, metricsFor, type BrandId, type CalendarPayload, type ShowroomMetrics } from "../../../lib/model";
import { loadBrandCalendar, loadPulse } from "../../../lib/store";

function CalendarScreen({ brand }: { brand: BrandId }) {
  const search = useSearchParams();
  const month = search.get("month") ?? undefined;
  const compose = search.get("compose") === "1";
  const focusPost = search.get("post") ?? "";
  const [data, setData] = useState<CalendarPayload | null>(null);
  const [metrics, setMetrics] = useState<ShowroomMetrics | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    void Promise.all([loadBrandCalendar(brand, month), loadPulse(brand)])
      .then(([payload, posts]) => {
        if (cancelled) return;
        setData(payload);
        setMetrics(metricsFor(posts));
      })
      .catch((caught: unknown) => {
        if (!cancelled) setError(caught instanceof Error ? caught.message : "Could not open the calendar.");
      });
    return () => {
      cancelled = true;
    };
  }, [brand, month]);

  if (error) return <p className="banner">{error}</p>;
  if (!data || !metrics) return <p className="quiet">Loading Content Calendar…</p>;
  return (
    <CommandShell brand={brand} section="calendar">
      <CalendarApp initial={data} metrics={metrics} compose={compose} focusPost={focusPost} />
    </CommandShell>
  );
}

export default function CalendarPage() {
  const params = useParams<{ brand: string }>();
  const brand = params.brand;
  if (!isBrand(brand)) notFound();
  return (
    <AuthGate nextPath={`/${brand}/calendar/`}>
      <Suspense fallback={<p className="quiet">Loading Content Calendar…</p>}>
        <CalendarScreen brand={brand} />
      </Suspense>
    </AuthGate>
  );
}
