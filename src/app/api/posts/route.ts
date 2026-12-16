import { requestHasSession } from "../../../lib/gate";
import { assertSameOrigin, fail, json, readJson } from "../../../lib/http";
import { isBrand } from "../../../lib/model";
import { actorFrom, createPost, readCreate } from "../../../lib/repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const blocked = assertSameOrigin(request);
    if (blocked) return blocked;
    if (!(await requestHasSession(request))) return json({ error: "Locked" }, 401);
    const body = await readJson(request);
    if (!isBrand(body.brand)) return json({ error: "Choose a showroom." }, 400);
    const id = await createPost(body.brand, readCreate(body), actorFrom(body));
    return json({ id }, 201);
  } catch (error) {
    return fail(error);
  }
}
