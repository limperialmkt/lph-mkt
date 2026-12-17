import { touchPresence } from "../../../lib/collab";
import { requestHasSession } from "../../../lib/gate";
import { assertSameOrigin, fail, json } from "../../../lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const blocked = assertSameOrigin(request);
    if (blocked) return blocked;
    if (!(await requestHasSession(request))) return json({ error: "Locked" }, 401);
    const text = await request.text();
    if (text.length > 2000) return json({ error: "That request is too large." }, 413);
    let body: Record<string, unknown> = {};
    if (text) {
      try {
        const parsed = JSON.parse(text) as unknown;
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return json({ error: "Send a JSON object." }, 400);
        body = parsed as Record<string, unknown>;
      } catch {
        return json({ error: "Send a JSON object." }, 400);
      }
    }
    const people = await touchPresence({
      clientId: typeof body.clientId === "string" ? body.clientId : "",
      name: typeof body.name === "string" ? body.name : "",
      showroom: typeof body.showroom === "string" ? body.showroom : "",
      section: typeof body.section === "string" ? body.section : "",
      offline: body.offline === true,
    });
    return json({ people });
  } catch (error) {
    return fail(error);
  }
}
