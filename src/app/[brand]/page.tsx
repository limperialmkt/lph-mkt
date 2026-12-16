import { notFound } from "next/navigation";
import { CalendarApp } from "../../components/calendar-app";
import { GateForm } from "../../components/gate-form";
import { jarHasSession } from "../../lib/gate";
import { isBrand } from "../../lib/model";
import { loadBrandCalendar } from "../../lib/repository";

export const dynamic = "force-dynamic";

export default async function BrandPage({
  params,
  searchParams,
}: {
  params: Promise<{ brand: string }>;
  searchParams: Promise<{ month?: string }>;
}) {
  const { brand } = await params;
  if (!isBrand(brand)) notFound();
  if (!(await jarHasSession())) return <GateForm nextPath={`/${brand}`} />;
  const { month } = await searchParams;
  const data = await loadBrandCalendar(brand, month);
  return <CalendarApp initial={data} />;
}
