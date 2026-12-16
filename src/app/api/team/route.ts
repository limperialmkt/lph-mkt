import { requestHasSession } from "../../../lib/gate";
import { assertSameOrigin, fail, json, readJson } from "../../../lib/http";
import { addTeamMember, actorFrom } from "../../../lib/repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const blocked = assertSameOrigin(request);
    if (blocked) return blocked;
    if (!(await requestHasSession(request))) return json({ error: "Locked" }, 401);
    const body = await readJson(request);
    actorFrom(body);
    const member = await addTeamMember(body.name);
    return json({ member }, 201);
  } catch (error) {
    return fail(error);
  }
}
