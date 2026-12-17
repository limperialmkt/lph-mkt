import "server-only";

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function json(data: unknown, status = 200, extra?: Record<string, string>): Response {
  const headers = new Headers({ "cache-control": "private, no-store" });
  if (extra) {
    for (const [key, value] of Object.entries(extra)) headers.set(key, value);
  }
  return Response.json(data, { status, headers });
}

export function fail(error: unknown): Response {
  if (error instanceof HttpError) return json({ error: error.message }, error.status);
  console.error(error instanceof Error ? error.message : "request failed");
  return json({ error: "Something went wrong." }, 500);
}

const APP_ORIGINS = new Set(["https://lph-mkt.apps.grok.bot"]);

function trustedOrigin(origin: string): boolean {
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    return false;
  }
  if (url.origin !== origin || url.username || url.password) return false;
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;
  const host = url.hostname;
  if (url.protocol === "http:" && (host === "localhost" || host === "127.0.0.1" || host === "::1")) return true;
  if (url.protocol === "https:" && APP_ORIGINS.has(url.origin)) return true;
  const extra = process.env.CONTENT_CALENDAR_ORIGIN?.trim() ?? "";
  if (!extra) return false;
  try {
    return new URL(extra).origin === url.origin;
  } catch {
    return false;
  }
}

export function assertSameOrigin(request: Request): Response | null {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return null;
  if (site) return json({ error: "Forbidden" }, 403);
  const origin = request.headers.get("origin");
  if (!origin || origin === "null" || !trustedOrigin(origin)) return json({ error: "Forbidden" }, 403);
  return null;
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  const length = Number(request.headers.get("content-length") ?? "0");
  if (length > 1_000_000) throw new HttpError(413, "That request is too large.");
  try {
    const body = (await request.json()) as unknown;
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new HttpError(400, "Send a JSON object.");
    return body as Record<string, unknown>;
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(400, "Send a JSON object.");
  }
}
