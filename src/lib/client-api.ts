import { AppError, errorMessage } from "./errors";
import { goHome } from "./paths";
import { parseSpreadsheet } from "./sheet";
import {
  actorFrom,
  addBriefNote,
  addComment,
  addTeamMember,
  addTerm,
  createEmptyMonth,
  createPost,
  deleteEmptyMonth,
  deletePost,
  deletePostPhoto,
  importCalendar,
  listBriefDates,
  listEvents,
  loadBrandCalendar,
  loadBrief,
  loadPerformance,
  loadPulse,
  readCreate,
  readPatch,
  removeTeamMember,
  removeTerm,
  renameTeamMember,
  renameTerm,
  savePerformance,
  savePhotoOrder,
  savePostPhoto,
  savePostPhotos,
  saveMonthThemes,
  searchBriefs,
  searchPosts,
  summarizePulse,
  touchPresence,
  updatePost,
  upsertBrief,
  listPostPhotos,
  type MonthImportSummary,
} from "./store";
import { parseTheme } from "./model";
import { clip, isBrand, isCatalogKind, isIsoDate, phnomPenhDate } from "./model";

function json(data: unknown, status = 200): Response {
  return Response.json(data, { status });
}

async function readBody(init?: RequestInit): Promise<Record<string, unknown>> {
  if (!init?.body) return {};
  if (typeof init.body === "string") {
    const parsed = JSON.parse(init.body) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new AppError(400, "Send a JSON object.");
    return parsed as Record<string, unknown>;
  }
  return {};
}

function pathOf(url: string): { pathname: string; search: URLSearchParams } {
  const parsed = new URL(url, "https://lph-mkt.local");
  return { pathname: parsed.pathname.replace(/\/$/, "") || "/", search: parsed.searchParams };
}

export async function apiFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const method = (init.method ?? "GET").toUpperCase();
  const { pathname, search } = pathOf(input);
  try {
    if (pathname === "/api/calendar" && method === "GET") {
      const brand = search.get("brand");
      if (!isBrand(brand)) return json({ error: "Choose a showroom." }, 400);
      return json(await loadBrandCalendar(brand, search.get("month") ?? undefined));
    }
    if (pathname === "/api/overview" && method === "GET") {
      const brand = search.get("brand");
      if (!isBrand(brand)) return json({ error: "Choose a showroom." }, 400);
      const posts = await loadPulse(brand);
      const today = phnomPenhDate();
      const brief = await loadBrief(today);
      return json({ ...summarizePulse(posts), today, brief });
    }
    if (pathname === "/api/search" && method === "GET") {
      const brand = search.get("brand");
      if (!isBrand(brand)) return json({ error: "Choose a showroom." }, 400);
      const q = clip(search.get("q"), 80).trim();
      if (q.length < 2) return json({ posts: [], briefs: [] });
      const [posts, briefs] = await Promise.all([searchPosts(brand, q), searchBriefs(q)]);
      return json({ posts, briefs });
    }
    if (pathname === "/api/posts" && method === "POST") {
      const body = await readBody(init);
      if (!isBrand(body.brand)) return json({ error: "Choose a showroom." }, 400);
      const id = await createPost(body.brand, readCreate(body), actorFrom(body));
      return json({ id }, 201);
    }
    const postMatch = /^\/api\/posts\/([^/]+)$/.exec(pathname);
    if (postMatch && method === "PATCH") {
      const body = await readBody(init);
      if (!isBrand(body.brand)) return json({ error: "Choose a showroom." }, 400);
      await updatePost(body.brand, decodeURIComponent(postMatch[1]), readPatch(body), actorFrom(body));
      return json({ ok: true });
    }
    if (postMatch && method === "DELETE") {
      const body = await readBody(init);
      if (!isBrand(body.brand)) return json({ error: "Choose a showroom." }, 400);
      await deletePost(body.brand, decodeURIComponent(postMatch[1]), actorFrom(body));
      return json({ ok: true });
    }
    const commentMatch = /^\/api\/posts\/([^/]+)\/comments$/.exec(pathname);
    if (commentMatch && method === "POST") {
      const body = await readBody(init);
      if (!isBrand(body.brand)) return json({ error: "Choose a showroom." }, 400);
      await addComment(body.brand, decodeURIComponent(commentMatch[1]), actorFrom(body), typeof body.body === "string" ? body.body : "");
      return json({ ok: true });
    }
    const photoMatch = /^\/api\/posts\/([^/]+)\/photo$/.exec(pathname);
    if (photoMatch && method === "GET") {
      return json({ photos: await listPostPhotos(decodeURIComponent(photoMatch[1])) });
    }
    if (photoMatch && method === "POST") {
      if (!(init.body instanceof FormData)) return json({ error: "Choose a photo." }, 400);
      const files = [...init.body.getAll("file"), ...init.body.getAll("files")].filter((item): item is File => item instanceof File);
      const actor = actorFrom({ actorName: init.body.get("actorName") });
      const replaceId = typeof init.body.get("replaceId") === "string" ? String(init.body.get("replaceId")) : "";
      const replaceLink = typeof init.body.get("replaceLink") === "string" ? String(init.body.get("replaceLink")) : "";
      if (files.length === 0) return json({ error: "Choose a photo." }, 400);
      if (replaceLink) await savePostPhoto(decodeURIComponent(photoMatch[1]), files[0], actor, "", replaceLink);
      else if (replaceId) await savePostPhoto(decodeURIComponent(photoMatch[1]), files[0], actor, replaceId);
      else await savePostPhotos(decodeURIComponent(photoMatch[1]), files, actor);
      return json({ ok: true });
    }
    const photoOrderMatch = /^\/api\/posts\/([^/]+)\/photo-order$/.exec(pathname);
    if (photoOrderMatch && method === "POST") {
      const body = await readBody(init);
      await savePhotoOrder(decodeURIComponent(photoOrderMatch[1]), Array.isArray(body.photoOrder) ? body.photoOrder.map((item) => String(item)) : []);
      return json({ ok: true });
    }
    if (photoMatch && method === "DELETE") {
      const body = await readBody(init);
      await deletePostPhoto(decodeURIComponent(photoMatch[1]), actorFrom(body), typeof body.photoId === "string" ? body.photoId : "");
      return json({ ok: true });
    }
    if (pathname === "/api/months" && method === "POST") {
      const body = await readBody(init);
      if (!isBrand(body.brand)) return json({ error: "Choose a showroom." }, 400);
      return json(await createEmptyMonth(body.brand, Number(body.year), Number(body.month), actorFrom(body)));
    }
    const monthMatch = /^\/api\/months\/([^/]+)$/.exec(pathname);
    if (monthMatch && method === "PATCH") {
      const body = await readBody(init);
      if (!isBrand(body.brand)) return json({ error: "Choose a showroom." }, 400);
      if (!Array.isArray(body.themes)) return json({ error: "Send the campaign cards." }, 400);
      await saveMonthThemes(body.brand, decodeURIComponent(monthMatch[1]), body.themes.map((theme, index) => parseTheme(theme, `theme-${index + 1}`)), actorFrom(body));
      return json({ ok: true });
    }
    if (monthMatch && method === "DELETE") {
      const body = await readBody(init);
      if (!isBrand(body.brand)) return json({ error: "Choose a showroom." }, 400);
      await deleteEmptyMonth(body.brand, decodeURIComponent(monthMatch[1]), actorFrom(body));
      return json({ ok: true });
    }
    if (pathname === "/api/team" && method === "POST") {
      const body = await readBody(init);
      return json(await addTeamMember(body.name));
    }
    const teamMatch = /^\/api\/team\/([^/]+)$/.exec(pathname);
    if (teamMatch && method === "PATCH") {
      const body = await readBody(init);
      await renameTeamMember(decodeURIComponent(teamMatch[1]), body.name);
      return json({ ok: true });
    }
    if (teamMatch && method === "DELETE") {
      await removeTeamMember(decodeURIComponent(teamMatch[1]));
      return json({ ok: true });
    }
    if (pathname === "/api/terms" && method === "POST") {
      const body = await readBody(init);
      if (!isBrand(body.brand) || !isCatalogKind(body.kind)) return json({ error: "Choose a showroom." }, 400);
      return json(await addTerm(body.brand, body.kind, body.label));
    }
    const termMatch = /^\/api\/terms\/([^/]+)$/.exec(pathname);
    if (termMatch && method === "PATCH") {
      const body = await readBody(init);
      if (!isBrand(body.brand)) return json({ error: "Choose a showroom." }, 400);
      await renameTerm(body.brand, decodeURIComponent(termMatch[1]), body.label);
      return json({ ok: true });
    }
    if (termMatch && method === "DELETE") {
      const body = await readBody(init);
      if (!isBrand(body.brand)) return json({ error: "Choose a showroom." }, 400);
      const result = await removeTerm(body.brand, decodeURIComponent(termMatch[1]), body.confirm === true);
      if ("used" in result) return json(result, 409);
      return json(result);
    }
    if (pathname === "/api/import" && method === "POST") {
      if (!(init.body instanceof FormData)) return json({ error: "Choose a spreadsheet." }, 400);
      const brand = init.body.get("brand");
      const modeValue = init.body.get("mode");
      const file = init.body.get("file");
      if (!isBrand(brand)) return json({ error: "Choose a showroom." }, 400);
      const mode = modeValue === "create" || modeValue === "append" || modeValue === "replace" ? modeValue : "preview";
      if (!(file instanceof File)) return json({ error: "Choose a spreadsheet." }, 400);
      const parsed = await parseSpreadsheet(new Uint8Array(await file.arrayBuffer()), file.name || "upload.xlsx");
      const actorName = init.body.get("actorName");
      const actor = typeof actorName === "string" ? actorName.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60) : "";
      const result = await importCalendar(brand, parsed, mode, actor);
      if ("conflict" in result) return json({ ...result, error: "That month already exists on this showroom." }, 409);
      return json(result);
    }
    if (pathname === "/api/morning-briefs" && method === "GET") {
      return json(await listBriefDates());
    }
    if (pathname === "/api/morning-briefs" && method === "POST") {
      const body = await readBody(init);
      return json({ brief: await upsertBrief(body) });
    }
    const briefMatch = /^\/api\/morning-briefs\/([^/]+)$/.exec(pathname);
    if (briefMatch && method === "GET") {
      const date = decodeURIComponent(briefMatch[1]);
      if (!isIsoDate(date)) return json({ error: "Choose a valid date." }, 400);
      const brief = await loadBrief(date);
      if (!brief) return json({ error: "No brief on that date." }, 404);
      return json({ brief });
    }
    const noteMatch = /^\/api\/morning-briefs\/([^/]+)\/notes$/.exec(pathname);
    if (noteMatch && method === "POST") {
      const body = await readBody(init);
      await addBriefNote(decodeURIComponent(noteMatch[1]), actorFrom(body), typeof body.body === "string" ? body.body : "");
      return json({ ok: true });
    }
    if (pathname === "/api/performance" && method === "GET") {
      const showroom = search.get("showroom");
      if (!isBrand(showroom)) return json({ error: "Choose a showroom." }, 400);
      return json({ snapshot: await loadPerformance(showroom) });
    }
    if (pathname === "/api/performance" && method === "POST") {
      const body = await readBody(init);
      if (!isBrand(body.showroom)) return json({ error: "Choose a showroom." }, 400);
      const actor = typeof body.actorName === "string" ? body.actorName.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60) : "";
      if (!actor) return json({ error: "Add your name first." }, 400);
      return json({ snapshot: await savePerformance(body.showroom, body.snapshot, actor) });
    }
    if (pathname === "/api/activity" && method === "GET") {
      return json({ events: await listEvents(search.get("showroom") ?? "", search.get("kind") ?? "") });
    }
    if (pathname === "/api/presence" && method === "POST") {
      const body = await readBody(init);
      const people = await touchPresence({
        clientId: typeof body.clientId === "string" ? body.clientId : "",
        name: typeof body.name === "string" ? body.name : "",
        showroom: typeof body.showroom === "string" ? body.showroom : "",
        section: typeof body.section === "string" ? body.section : "",
        offline: body.offline === true,
      });
      return json({ people });
    }
    if (pathname === "/api/sync" && method === "GET") {
      return json({ revision: String(Date.now()) });
    }
    return json({ error: "Unknown request." }, 404);
  } catch (error) {
    const status = error instanceof AppError ? error.status : 500;
    if (status === 401) goHome();
    return json({ error: errorMessage(error) }, status);
  }
}

export async function requestJson<T>(url: string, method: string, body?: unknown): Promise<T> {
  const response = await apiFetch(url, {
    method,
    headers: body instanceof FormData ? undefined : { "content-type": "application/json" },
    body: body instanceof FormData ? body : body === undefined ? undefined : JSON.stringify(body),
  });
  const data = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (response.status === 401) {
    goHome();
    throw new Error("Locked");
  }
  if (!response.ok) throw new Error(data.error || "Something went wrong.");
  return data;
}

export type { MonthImportSummary };
