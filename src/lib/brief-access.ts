import "server-only";
import { briefTokenMatches } from "./briefs";
import { requestHasSession } from "./gate";
import { assertSameOrigin, json } from "./http";

export async function allowBriefRequest(request: Request, write: boolean): Promise<Response | null> {
  if (briefTokenMatches(request)) return null;
  if (write) {
    const blocked = assertSameOrigin(request);
    if (blocked) return blocked;
  }
  if (!(await requestHasSession(request))) return json({ error: "Locked" }, 401);
  return null;
}
