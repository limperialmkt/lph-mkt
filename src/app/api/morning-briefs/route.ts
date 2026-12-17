import { allowBriefRequest } from "../../../lib/brief-access";
import { listBriefDates, upsertBrief } from "../../../lib/briefs";
import { fail, json, readJson } from "../../../lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const blocked = await allowBriefRequest(request, false);
    if (blocked) return blocked;
    return json(await listBriefDates());
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: Request) {
  try {
    const blocked = await allowBriefRequest(request, true);
    if (blocked) return blocked;
    const body = await readJson(request);
    const brief = await upsertBrief(body);
    return json({ brief });
  } catch (error) {
    return fail(error);
  }
}
