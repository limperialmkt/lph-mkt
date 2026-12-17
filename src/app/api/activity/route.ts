import { listEvents } from "../../../lib/collab";
import { requestHasSession } from "../../../lib/gate";
import { fail, json } from "../../../lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    if (!(await requestHasSession(request))) return json({ error: "Locked" }, 401);
    const url = new URL(request.url);
    const showroom = url.searchParams.get("showroom") ?? "";
    const kind = url.searchParams.get("kind") ?? "";
    return json({ events: await listEvents(showroom, kind) });
  } catch (error) {
    return fail(error);
  }
}
