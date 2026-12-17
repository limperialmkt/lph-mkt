import "server-only";
import { recordEvent } from "./collab";
import { sql } from "./db";
import { HttpError } from "./http";
import type { BrandId } from "./model";
import { PERFORMANCE_SEED, PERFORMANCE_SEED_VERSION, readSnapshot, type PerfSnapshot } from "./performance-data";

function parsePayload(raw: string, showroom: BrandId): PerfSnapshot | null {
  try {
    const value = JSON.parse(raw) as unknown;
    const read = readSnapshot(showroom, value);
    return "snapshot" in read ? read.snapshot : null;
  } catch {
    return null;
  }
}

function storedVersion(payload: string): number | null {
  try {
    const value = JSON.parse(payload) as { seedVersion?: unknown };
    return typeof value.seedVersion === "number" ? value.seedVersion : null;
  } catch {
    return null;
  }
}

export async function loadPerformance(showroom: BrandId): Promise<PerfSnapshot> {
  const rows = await sql<{ payload: string }>("select payload from performance_snapshots where showroom = $1", [showroom]);
  const payload = rows[0]?.payload ?? "";
  if (payload && storedVersion(payload) === PERFORMANCE_SEED_VERSION) {
    const saved = parsePayload(payload, showroom);
    if (saved) return saved;
  }
  const seed = PERFORMANCE_SEED[showroom];
  await sql(
    `insert into performance_snapshots (showroom, payload, updated_at) values ($1, $2, now())
     on conflict (showroom) do update set payload = excluded.payload, updated_at = now()`,
    [showroom, JSON.stringify(seed)],
  );
  return seed;
}

export async function savePerformance(showroom: BrandId, value: unknown, actor: string): Promise<PerfSnapshot> {
  const read = readSnapshot(showroom, value);
  if ("error" in read) throw new HttpError(400, read.error);
  await sql(
    `insert into performance_snapshots (showroom, payload, updated_at) values ($1, $2, now())
     on conflict (showroom) do update set payload = excluded.payload, updated_at = now()`,
    [showroom, JSON.stringify(read.snapshot)],
  );
  await recordEvent({
    kind: "edit",
    actor,
    showroom,
    summary: "Updated Social & Ad Performance",
  });
  return read.snapshot;
}
