import { allowBriefRequest } from "../../../../../lib/brief-access";
import { addBriefNote } from "../../../../../lib/briefs";
import { fail, json, readJson } from "../../../../../lib/http";
import { isIsoDate } from "../../../../../lib/model";
import { actorFrom } from "../../../../../lib/repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ date: string }> }) {
  try {
    const blocked = await allowBriefRequest(request, true);
    if (blocked) return blocked;
    const { date } = await context.params;
    if (!isIsoDate(date)) return json({ error: "Choose a valid date." }, 400);
    const body = await readJson(request);
    if (request.headers.get("authorization")?.toLowerCase().startsWith("bearer ")) {
      return json({ error: "Notes are added from the app." }, 403);
    }
    await addBriefNote(date, actorFrom(body), typeof body.body === "string" ? body.body : "");
    return json({ ok: true }, 201);
  } catch (error) {
    return fail(error);
  }
}
