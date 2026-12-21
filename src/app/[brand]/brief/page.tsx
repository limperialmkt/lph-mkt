"use client";

import { Suspense, useEffect, useState } from "react";
import { notFound, useParams, useSearchParams } from "next/navigation";
import { AuthGate } from "../../../components/auth-gate";
import { BriefView } from "../../../components/brief-view";
import { CommandShell } from "../../../components/command-shell";
import { isBrand, isIsoDate, phnomPenhDate, type BrandId, type MorningBrief } from "../../../lib/model";
import { listBriefDates, loadBrief } from "../../../lib/store";

function BriefScreen({ brand }: { brand: BrandId }) {
  const search = useSearchParams();
  const dateParam = search.get("date") ?? "";
  const chosen = dateParam && isIsoDate(dateParam) ? dateParam : phnomPenhDate();
  const [dates, setDates] = useState<string[] | null>(null);
  const [brief, setBrief] = useState<MorningBrief | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    void Promise.all([listBriefDates(), loadBrief(chosen)])
      .then(([archive, loaded]) => {
        if (cancelled) return;
        setDates(archive.dates);
        setBrief(loaded);
      })
      .catch((caught: unknown) => {
        if (!cancelled) setError(caught instanceof Error ? caught.message : "Could not open Morning Brief.");
      });
    return () => {
      cancelled = true;
    };
  }, [chosen]);

  if (error) return <p className="banner">{error}</p>;
  if (!dates) return <p className="quiet">Loading Morning Brief…</p>;
  return (
    <CommandShell brand={brand} section="brief">
      <BriefView brand={brand} dates={dates} initialDate={chosen} initial={brief} />
    </CommandShell>
  );
}

export default function BriefPage() {
  const params = useParams<{ brand: string }>();
  const brand = params.brand;
  if (!isBrand(brand)) notFound();
  return (
    <AuthGate nextPath={`/${brand}/brief/`}>
      <Suspense fallback={<p className="quiet">Loading Morning Brief…</p>}>
        <BriefScreen brand={brand} />
      </Suspense>
    </AuthGate>
  );
}
