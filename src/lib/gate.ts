import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { sql } from "./db";

const COOKIE = "calendar_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

function configuredPassword(): string {
  return process.env.CONTENT_CALENDAR_PASSWORD?.trim() ?? "";
}

export function gateConfigured(): boolean {
  // Published hosting injects CONTENT_CALENDAR_PASSWORD. This VM does not receive
  // that value, so local runs set the same variable in the server process.
  return configuredPassword() !== "";
}

export function passwordMatches(input: string): boolean {
  const expected = configuredPassword();
  const left = createHash("sha256").update(input, "utf8").digest();
  const right = createHash("sha256").update(expected, "utf8").digest();
  return expected !== "" && timingSafeEqual(left, right);
}

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  return createHash("sha256").update(forwarded.slice(0, 80), "utf8").digest("hex");
}

export async function registerFailure(request: Request): Promise<boolean> {
  const rows = await sql<{ fails: number }>(
    `insert into login_attempts (client_key, fails, reset_at)
     values ($1, 1, now() + interval '15 minutes')
     on conflict (client_key) do update set
       fails = case when login_attempts.reset_at <= now() then 1 else login_attempts.fails + 1 end,
       reset_at = case when login_attempts.reset_at <= now() then now() + interval '15 minutes' else login_attempts.reset_at end
     returning fails`,
    [clientKey(request)],
  );
  return Number(rows[0]?.fails ?? 0) > 10;
}

export async function clearFailures(request: Request): Promise<void> {
  await sql("delete from login_attempts where client_key = $1", [clientKey(request)]);
}

async function sessionKey(): Promise<string> {
  const existing = await sql<{ value: string }>("select value from app_secrets where key = $1", ["session_key"]);
  if (existing[0]?.value) return existing[0].value;
  const created = randomBytes(32).toString("base64url");
  await sql("insert into app_secrets (key, value) values ($1, $2) on conflict (key) do nothing", [
    "session_key",
    created,
  ]);
  const again = await sql<{ value: string }>("select value from app_secrets where key = $1", ["session_key"]);
  if (!again[0]?.value) throw new Error("Could not store the session key");
  return again[0].value;
}

function passwordTag(): string {
  return createHash("sha256").update(configuredPassword(), "utf8").digest("base64url").slice(0, 16);
}

export async function createSessionValue(): Promise<string> {
  const exp = Date.now() + MAX_AGE_SECONDS * 1000;
  const nonce = randomBytes(16).toString("base64url");
  const payload = `${exp}.${nonce}.${passwordTag()}`;
  const mac = createHmac("sha256", await sessionKey()).update(payload).digest("base64url");
  return `${payload}.${mac}`;
}

export async function verifySessionValue(value: string | undefined | null): Promise<boolean> {
  if (!value || !gateConfigured()) return false;
  const parts = value.split(".");
  if (parts.length !== 4) return false;
  const [exp, nonce, tag, mac] = parts;
  if (!/^\d+$/.test(exp) || !nonce || !tag || !mac) return false;
  if (tag !== passwordTag()) return false;
  if (Number(exp) <= Date.now()) return false;
  const payload = `${exp}.${nonce}.${tag}`;
  const expected = createHmac("sha256", await sessionKey()).update(payload).digest("base64url");
  const left = Buffer.from(mac);
  const right = Buffer.from(expected);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

function readCookie(header: string | null, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return undefined;
}

function isHttps(request: Request): boolean {
  if (new URL(request.url).protocol === "https:") return true;
  return request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() === "https";
}

export async function sessionCookie(value: string, request: Request): Promise<string> {
  const parts = [
    `${COOKIE}=${encodeURIComponent(value)}`,
    "HttpOnly",
    "Path=/",
    "SameSite=Lax",
    `Max-Age=${MAX_AGE_SECONDS}`,
  ];
  if (isHttps(request)) parts.push("Secure");
  return parts.join("; ");
}

export function clearSessionCookie(request: Request): string {
  const parts = [`${COOKIE}=`, "HttpOnly", "Path=/", "SameSite=Lax", "Max-Age=0"];
  if (isHttps(request)) parts.push("Secure");
  return parts.join("; ");
}

export async function requestHasSession(request: Request): Promise<boolean> {
  return verifySessionValue(readCookie(request.headers.get("cookie"), COOKIE));
}

export async function jarHasSession(): Promise<boolean> {
  const { cookies } = await import("next/headers");
  const jar = await cookies();
  return verifySessionValue(jar.get(COOKIE)?.value);
}
