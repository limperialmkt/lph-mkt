import { allowBriefRequest } from "../../../../lib/brief-access";
import { deleteBrief, loadBrief } from "../../../../lib/briefs";
import { fail, json, readJson } from "../../../../lib/http";
import { isIsoDate } from "../../../../lib/model";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ date: string }> }) {
  try {
    const blocked = await allowBriefRequest(request, false);
    if (blocked) return blocked;
    const { date } = await context.params;
    if (!isIsoDate(date)) return json({ error: "Choose a valid date." }, 400);
    const brief = await loadBrief(date);
    if (!brief) return json({ error: "No brief on that date." }, 404);
    return json({ brief });
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ date: string }> }) {
  try {
    const blocked = await allowBriefRequest(request, true);
    if (blocked) return blocked;
    const { date } = await context.params;
    if (request.headers.get("content-length") && Number(request.headers.get("content-length")) > 0) {
      await readJson(request).catch(() => undefined);
    }
    await deleteBrief(date);
    return json({ ok: true });
  } catch (error) {
    return fail(error);
  }
}
