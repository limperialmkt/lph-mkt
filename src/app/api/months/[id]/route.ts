import { requestHasSession } from "../../../../lib/gate";
import { assertSameOrigin, fail, json, readJson } from "../../../../lib/http";
import { isBrand } from "../../../../lib/model";
import { actorFrom, deleteEmptyMonth } from "../../../../lib/repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const blocked = assertSameOrigin(request);
    if (blocked) return blocked;
    if (!(await requestHasSession(request))) return json({ error: "Locked" }, 401);
    const { id } = await context.params;
    if (!/^[A-Za-z0-9_-]{1,80}$/.test(id)) return json({ error: "Unknown month." }, 404);
    const body = await readJson(request);
    if (!isBrand(body.brand)) return json({ error: "Choose a showroom." }, 400);
    const actor = actorFrom(body);
    await deleteEmptyMonth(body.brand, id, actor);
    return json({ ok: true });
  } catch (error) {
    return fail(error);
  }
}
