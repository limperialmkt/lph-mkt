import { notFound } from "next/navigation";
import { BriefView } from "../../../components/brief-view";
import { CommandShell } from "../../../components/command-shell";
import { GateForm } from "../../../components/gate-form";
import { listBriefDates, loadBrief } from "../../../lib/briefs";
import { jarHasSession } from "../../../lib/gate";
import { isBrand, isIsoDate, phnomPenhDate } from "../../../lib/model";

export const dynamic = "force-dynamic";

export default async function BriefPage({
  params,
  searchParams,
}: {
  params: Promise<{ brand: string }>;
  searchParams: Promise<{ date?: string }>;
}) {
  const { brand } = await params;
  if (!isBrand(brand)) notFound();
  const { date } = await searchParams;
  const chosen = date && isIsoDate(date) ? date : phnomPenhDate();
  if (!(await jarHasSession())) return <GateForm nextPath={`/${brand}/brief?date=${chosen}`} />;
  const archive = await listBriefDates();
  const brief = await loadBrief(chosen);
  return (
    <CommandShell brand={brand} section="brief">
      <BriefView brand={brand} dates={archive.dates} initialDate={chosen} initial={brief} />
    </CommandShell>
  );
}
