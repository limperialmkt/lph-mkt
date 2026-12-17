import { requestHasSession } from "../../../lib/gate";
import { assertSameOrigin, fail, json, readJson } from "../../../lib/http";
import { isBrand } from "../../../lib/model";
import { actorFrom, createEmptyMonth } from "../../../lib/repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const blocked = assertSameOrigin(request);
    if (blocked) return blocked;
    if (!(await requestHasSession(request))) return json({ error: "Locked" }, 401);
    const body = await readJson(request);
    if (!isBrand(body.brand)) return json({ error: "Choose a showroom." }, 400);
    const actor = actorFrom(body);
    const year = typeof body.year === "number" ? body.year : Number(body.year);
    const month = typeof body.month === "number" ? body.month : Number(body.month);
    const created = await createEmptyMonth(body.brand, year, month, actor);
    return json(created, created.created ? 201 : 200);
  } catch (error) {
    return fail(error);
  }
}
