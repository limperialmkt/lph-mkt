"use client";

import { notFound, useParams } from "next/navigation";
import { AuthGate } from "../../../components/auth-gate";
import { CommandShell } from "../../../components/command-shell";
import { ReportsView } from "../../../components/reports-view";
import { isBrand } from "../../../lib/model";

export default function ReportsPage() {
  const params = useParams<{ brand: string }>();
  const brand = params.brand;
  if (!isBrand(brand)) notFound();
  return (
    <AuthGate nextPath={`/${brand}/reports/`}>
      <CommandShell brand={brand} section="reports">
        <ReportsView brand={brand} />
      </CommandShell>
    </AuthGate>
  );
}
