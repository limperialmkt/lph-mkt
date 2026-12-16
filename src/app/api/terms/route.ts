import { requestHasSession } from "../../../lib/gate";
import { assertSameOrigin, fail, json, readJson } from "../../../lib/http";
import { isBrand, isCatalogKind } from "../../../lib/model";
import { actorFrom, addTerm } from "../../../lib/repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const blocked = assertSameOrigin(request);
    if (blocked) return blocked;
    if (!(await requestHasSession(request))) return json({ error: "Locked" }, 401);
    const body = await readJson(request);
    if (!isBrand(body.brand)) return json({ error: "Choose a showroom." }, 400);
    if (!isCatalogKind(body.kind)) return json({ error: "Choose a list." }, 400);
    actorFrom(body);
    const term = await addTerm(body.brand, body.kind, body.label);
    return json({ term }, 201);
  } catch (error) {
    return fail(error);
  }
}
