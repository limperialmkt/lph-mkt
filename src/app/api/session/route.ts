import { recordEvent } from "../../../lib/collab";
import {
  clearFailures,
  clearSessionCookie,
  createSessionValue,
  gateConfigured,
  passwordMatches,
  registerFailure,
  requestHasSession,
  sessionCookie,
} from "../../../lib/gate";
import { assertSameOrigin, fail, json, readJson } from "../../../lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const blocked = assertSameOrigin(request);
    if (blocked) return blocked;
    if (await registerFailure(request)) return json({ error: "Too many attempts. Wait a few minutes." }, 429);
    if (!gateConfigured()) return json({ error: "The shared password is not configured yet." }, 503);
    const body = await readJson(request);
    const password = typeof body.password === "string" ? body.password.slice(0, 200) : "";
    if (!passwordMatches(password)) return json({ error: "That password isn't right." }, 401);
    await clearFailures(request);
    const name = typeof body.name === "string" ? body.name.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60) : "";
    if (name) await recordEvent({ kind: "access", actor: name, showroom: "", summary: "Signed in" });
    const value = await createSessionValue();
    return json({ ok: true }, 200, { "set-cookie": await sessionCookie(value, request) });
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const blocked = assertSameOrigin(request);
    if (blocked) return blocked;
    if (!(await requestHasSession(request))) return json({ ok: true }, 200, { "set-cookie": clearSessionCookie(request) });
    return json({ ok: true }, 200, { "set-cookie": clearSessionCookie(request) });
  } catch (error) {
    return fail(error);
  }
}
