import { requestHasSession } from "../../../lib/gate";
import { fail, json } from "../../../lib/http";
import { isBrand } from "../../../lib/model";
import { loadBrandCalendar } from "../../../lib/repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    if (!(await requestHasSession(request))) return json({ error: "Locked" }, 401);
    const url = new URL(request.url);
    const brand = url.searchParams.get("brand");
    if (!isBrand(brand)) return json({ error: "Choose a showroom." }, 400);
    const month = url.searchParams.get("month") ?? undefined;
    return json(await loadBrandCalendar(brand, month));
  } catch (error) {
    return fail(error);
  }
}
