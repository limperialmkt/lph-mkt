import { searchBriefs } from "../../../lib/briefs";
import { requestHasSession } from "../../../lib/gate";
import { fail, json } from "../../../lib/http";
import { clip, isBrand } from "../../../lib/model";
import { searchPosts } from "../../../lib/repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    if (!(await requestHasSession(request))) return json({ error: "Locked" }, 401);
    const url = new URL(request.url);
    const brand = url.searchParams.get("brand");
    if (!isBrand(brand)) return json({ error: "Choose a showroom." }, 400);
    const q = clip(url.searchParams.get("q"), 80).trim();
    if (q.length < 2) return json({ posts: [], briefs: [] });
    const [posts, briefs] = await Promise.all([searchPosts(brand, q), searchBriefs(q)]);
    return json({ posts, briefs });
  } catch (error) {
    return fail(error);
  }
}
