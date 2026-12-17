import { notFound } from "next/navigation";
import { CalendarApp } from "../../../components/calendar-app";
import { CommandShell } from "../../../components/command-shell";
import { GateForm } from "../../../components/gate-form";
import { jarHasSession } from "../../../lib/gate";
import { isBrand, metricsFor } from "../../../lib/model";
import { loadBrandCalendar, loadPulse } from "../../../lib/repository";

export const dynamic = "force-dynamic";

export default async function CalendarPage({
  params,
  searchParams,
}: {
  params: Promise<{ brand: string }>;
  searchParams: Promise<{ month?: string; compose?: string; post?: string }>;
}) {
  const { brand } = await params;
  if (!isBrand(brand)) notFound();
  const query = await searchParams;
  const nextPath = `/${brand}/calendar${query.month ? `?month=${encodeURIComponent(query.month)}` : ""}`;
  if (!(await jarHasSession())) return <GateForm nextPath={nextPath} />;
  const [data, posts] = await Promise.all([loadBrandCalendar(brand, query.month), loadPulse(brand)]);
  return (
    <CommandShell brand={brand} section="calendar">
      <CalendarApp initial={data} metrics={metricsFor(posts)} compose={query.compose === "1"} focusPost={query.post ?? ""} />
    </CommandShell>
  );
}
