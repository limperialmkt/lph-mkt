import { readRevision } from "../../../lib/collab";
import { requestHasSession } from "../../../lib/gate";
import { fail, json } from "../../../lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    if (!(await requestHasSession(request))) return json({ error: "Locked" }, 401);
    return json({ revision: await readRevision() });
  } catch (error) {
    return fail(error);
  }
}
