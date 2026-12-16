import { requestHasSession } from "../../../../lib/gate";
import { assertSameOrigin, fail, json, readJson } from "../../../../lib/http";
import { isBrand } from "../../../../lib/model";
import { actorFrom, deletePost, readPatch, updatePost } from "../../../../lib/repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function safeId(id: string): boolean {
  return /^[A-Za-z0-9_-]{1,80}$/.test(id);
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const blocked = assertSameOrigin(request);
    if (blocked) return blocked;
    if (!(await requestHasSession(request))) return json({ error: "Locked" }, 401);
    const { id } = await context.params;
    if (!safeId(id)) return json({ error: "Unknown post." }, 404);
    const body = await readJson(request);
    if (!isBrand(body.brand)) return json({ error: "Choose a showroom." }, 400);
    await updatePost(body.brand, id, readPatch(body), actorFrom(body));
    return json({ ok: true });
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const blocked = assertSameOrigin(request);
    if (blocked) return blocked;
    if (!(await requestHasSession(request))) return json({ error: "Locked" }, 401);
    const { id } = await context.params;
    if (!safeId(id)) return json({ error: "Unknown post." }, 404);
    const body = await readJson(request);
    if (!isBrand(body.brand)) return json({ error: "Choose a showroom." }, 400);
    actorFrom(body);
    await deletePost(body.brand, id);
    return json({ ok: true });
  } catch (error) {
    return fail(error);
  }
}
