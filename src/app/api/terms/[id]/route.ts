import { requestHasSession } from "../../../../lib/gate";
import { assertSameOrigin, fail, json, readJson } from "../../../../lib/http";
import { isBrand } from "../../../../lib/model";
import { actorFrom, removeTerm, renameTerm } from "../../../../lib/repository";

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
    if (!safeId(id)) return json({ error: "That entry is not on this showroom." }, 404);
    const body = await readJson(request);
    if (!isBrand(body.brand)) return json({ error: "Choose a showroom." }, 400);
    actorFrom(body);
    await renameTerm(body.brand, id, body.label);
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
    if (!safeId(id)) return json({ error: "That entry is not on this showroom." }, 404);
    const body = await readJson(request);
    if (!isBrand(body.brand)) return json({ error: "Choose a showroom." }, 400);
    actorFrom(body);
    const result = await removeTerm(body.brand, id, body.confirm === true);
    if ("used" in result) {
      const posts = result.used === 1 ? "1 post uses" : `${result.used} posts use`;
      return json(
        {
          error: `${posts} "${result.label}". Remove it from the list? Those posts keep this wording.`,
          used: result.used,
          label: result.label,
        },
        409,
      );
    }
    return json({ ok: true });
  } catch (error) {
    return fail(error);
  }
}
