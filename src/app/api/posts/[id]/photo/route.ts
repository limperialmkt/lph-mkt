import { requestHasSession } from "../../../../../lib/gate";
import { assertSameOrigin, fail, json } from "../../../../../lib/http";
import { PHOTO_MAX_BYTES } from "../../../../../lib/model";
import { actorFrom } from "../../../../../lib/repository";
import { deletePostPhoto, detectPhoto, readPostPhoto, savePostPhoto } from "../../../../../lib/photos";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function safeId(id: string): boolean {
  return /^[A-Za-z0-9_-]{1,80}$/.test(id);
}

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    if (!(await requestHasSession(_request))) return json({ error: "Locked" }, 401);
    const { id } = await context.params;
    if (!safeId(id)) return json({ error: "Unknown post." }, 404);
    const photo = await readPostPhoto(id);
    if (!photo) return json({ error: "No photo on this post." }, 404);
    const body = new Uint8Array(photo.bytes);
    return new Response(body, {
      status: 200,
      headers: {
        "content-type": photo.type,
        "content-length": String(photo.bytes.length),
        "cache-control": "private, max-age=86400",
        "x-content-type-options": "nosniff",
        "content-disposition": "inline",
      },
    });
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const blocked = assertSameOrigin(request);
    if (blocked) return blocked;
    if (!(await requestHasSession(request))) return json({ error: "Locked" }, 401);
    const { id } = await context.params;
    if (!safeId(id)) return json({ error: "Unknown post." }, 404);
    const form = await request.formData();
    const file = form.get("file");
    const actor = actorFrom({ actorName: form.get("actorName") });
    if (!(file instanceof File)) return json({ error: "Choose a photo." }, 400);
    if (file.size === 0) return json({ error: "That photo is empty." }, 400);
    if (file.size > PHOTO_MAX_BYTES) return json({ error: "Use a photo under 5 MB." }, 413);
    const bytes = new Uint8Array(await file.arrayBuffer());
    const type = detectPhoto(bytes);
    if (!type) return json({ error: "Use a JPG, PNG, or WebP photo." }, 400);
    await savePostPhoto(id, bytes, type, actor);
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
    const body = (await request.json().catch(() => null)) as { actorName?: unknown } | null;
    const actor = actorFrom({ actorName: body?.actorName });
    await deletePostPhoto(id, actor);
    return json({ ok: true });
  } catch (error) {
    return fail(error);
  }
}
