"use client";

import { useEffect, useState } from "react";
import { notFound, useParams } from "next/navigation";
import { AuthGate } from "../../components/auth-gate";
import { CommandShell } from "../../components/command-shell";
import { OverviewView } from "../../components/overview-view";
import { isBrand, phnomPenhDate, type BrandId } from "../../lib/model";
import { loadBrief, loadPerformance, loadPulse, summarizePulse } from "../../lib/store";
import type { PerfSnapshot } from "../../lib/performance-data";
import type { MorningBrief, Platform, PulsePost, ShowroomMetrics, Status } from "../../lib/model";

type OverviewData = {
  metrics: ShowroomMetrics;
  byStatus: Record<Status, number>;
  byPlatform: Record<Platform, number>;
  upcoming: PulsePost[];
  today: string;
  brief: MorningBrief | null;
};

function OverviewScreen({ brand }: { brand: BrandId }) {
  const [initial, setInitial] = useState<OverviewData | null>(null);
  const [performance, setPerformance] = useState<PerfSnapshot | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const today = phnomPenhDate();
    void Promise.all([loadPulse(brand), loadBrief(today), loadPerformance(brand)])
      .then(([posts, brief, snapshot]) => {
        if (cancelled) return;
        setInitial({ ...summarizePulse(posts), today, brief });
        setPerformance(snapshot);
      })
      .catch((caught: unknown) => {
        if (!cancelled) setError(caught instanceof Error ? caught.message : "Could not open Overview.");
      });
    return () => {
      cancelled = true;
    };
  }, [brand]);

  if (error) return <p className="banner">{error}</p>;
  if (!initial || !performance) return <p className="quiet">Loading Overview…</p>;
  return (
    <CommandShell brand={brand} section="overview">
      <OverviewView brand={brand} initial={initial} performance={performance} />
    </CommandShell>
  );
}

export default function OverviewPage() {
  const params = useParams<{ brand: string }>();
  const brand = params.brand;
  if (!isBrand(brand)) notFound();
  return (
    <AuthGate nextPath={`/${brand}/`}>
      <OverviewScreen brand={brand} />
    </AuthGate>
  );
}
