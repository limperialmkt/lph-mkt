import { redirect } from "next/navigation";
import { GateForm } from "../components/gate-form";
import { jarHasSession } from "../lib/gate";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  if (await jarHasSession()) redirect("/lpl");
  return <GateForm nextPath="/lpl" />;
}
