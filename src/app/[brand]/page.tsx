import { notFound } from "next/navigation";
import { CommandShell } from "../../components/command-shell";
import { GateForm } from "../../components/gate-form";
import { OverviewView } from "../../components/overview-view";
import { loadBrief } from "../../lib/briefs";
import { jarHasSession } from "../../lib/gate";
import { isBrand, phnomPenhDate } from "../../lib/model";
import { loadPerformance } from "../../lib/performance";
import { loadPulse, summarizePulse } from "../../lib/repository";

export const dynamic = "force-dynamic";

export default async function OverviewPage({ params }: { params: Promise<{ brand: string }> }) {
  const { brand } = await params;
  if (!isBrand(brand)) notFound();
  if (!(await jarHasSession())) return <GateForm nextPath={`/${brand}`} />;
  const posts = await loadPulse(brand);
  const today = phnomPenhDate();
  const [brief, performance] = await Promise.all([loadBrief(today), loadPerformance(brand)]);
  return (
    <CommandShell brand={brand} section="overview">
      <OverviewView brand={brand} initial={{ ...summarizePulse(posts), today, brief }} performance={performance} />
    </CommandShell>
  );
}
