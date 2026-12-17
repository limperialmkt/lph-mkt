import { loadBrief } from "../../../lib/briefs";
import { requestHasSession } from "../../../lib/gate";
import { fail, json } from "../../../lib/http";
import { isBrand, phnomPenhDate } from "../../../lib/model";
import { loadPulse, summarizePulse } from "../../../lib/repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    if (!(await requestHasSession(request))) return json({ error: "Locked" }, 401);
    const brand = new URL(request.url).searchParams.get("brand");
    if (!isBrand(brand)) return json({ error: "Choose a showroom." }, 400);
    const posts = await loadPulse(brand);
    const today = phnomPenhDate();
    const brief = await loadBrief(today);
    return json({ ...summarizePulse(posts), today, brief });
  } catch (error) {
    return fail(error);
  }
}
