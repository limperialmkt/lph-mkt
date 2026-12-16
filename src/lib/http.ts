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

export function assertSameOrigin(request: Request): Response | null {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return null;
  if (site) return json({ error: "Forbidden" }, 403);
  const origin = request.headers.get("origin");
  if (!origin || origin === "null") return json({ error: "Forbidden" }, 403);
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
