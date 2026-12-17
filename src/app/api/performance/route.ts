import { allowBriefRequest } from "../../../lib/brief-access";
import { briefTokenMatches } from "../../../lib/briefs";
import { fail, json, readJson } from "../../../lib/http";
import { isBrand } from "../../../lib/model";
import { loadPerformance, savePerformance } from "../../../lib/performance";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const blocked = await allowBriefRequest(request, false);
    if (blocked) return blocked;
    const showroom = new URL(request.url).searchParams.get("showroom");
    if (!isBrand(showroom)) return json({ error: "Choose a showroom." }, 400);
    return json({ snapshot: await loadPerformance(showroom) });
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: Request) {
  try {
    const blocked = await allowBriefRequest(request, true);
    if (blocked) return blocked;
    const body = await readJson(request);
    const showroom = body.showroom;
    if (!isBrand(showroom)) return json({ error: "Choose a showroom." }, 400);
    const named = typeof body.actorName === "string" ? body.actorName.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60) : "";
    const actor = named || (briefTokenMatches(request) ? "Meta Business Suite" : "");
    if (!actor) return json({ error: "Add your name first." }, 400);
    const snapshot = await savePerformance(showroom, body.snapshot, actor);
    return json({ snapshot });
  } catch (error) {
    return fail(error);
  }
}
