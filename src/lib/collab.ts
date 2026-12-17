import "server-only";
import { randomUUID } from "node:crypto";
import { sql } from "./db";

type Query = <T = Record<string, unknown>>(text: string, params?: unknown[]) => Promise<T[]>;

export type TeamEvent = {
  id: string;
  kind: "access" | "edit";
  actorName: string;
  showroom: string;
  summary: string;
  createdAt: string;
};

export type PresencePerson = {
  name: string;
  showroom: string;
  section: string;
};

const SECTIONS = new Set(["overview", "brief", "calendar"]);

function cleanName(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
}

export function subjectLine(name: string, theme = ""): string {
  const line = name.split("\n").map((part) => part.trim()).find(Boolean) || theme.trim() || "a post";
  return line.replace(/\s+/g, " ").slice(0, 80);
}

export async function recordEvent(
  event: { kind: "access" | "edit"; actor: string; showroom: string; summary: string },
  query: Query = sql,
): Promise<void> {
  const actor = cleanName(event.actor);
  const summary = event.summary.replace(/\u0000/g, "").replace(/\s+/g, " ").trim().slice(0, 240);
  if (!actor || !summary) return;
  const showroom = event.showroom === "lpl" || event.showroom === "lph" || event.showroom === "both" ? event.showroom : "";
  await query(
    "insert into team_events (id, kind, actor_name, showroom, summary) values ($1, $2, $3, $4, $5)",
    [randomUUID(), event.kind, actor, showroom, summary],
  );
  await query(
    `delete from team_events where id in (
       select id from team_events order by created_at desc, id desc offset 500
     )`,
  );
  if (event.kind === "edit") await query("update sync_clock set revision = now() where id = 1");
}

export async function listEvents(showroom: string, kind: string): Promise<TeamEvent[]> {
  const room = showroom === "lpl" || showroom === "lph" ? showroom : "";
  const filter = kind === "access" || kind === "edit" ? kind : "";
  const rows = await sql<{ id: string; kind: "access" | "edit"; actor_name: string; showroom: string; summary: string; created_at: string }>(
    `select id, kind, actor_name, showroom, summary, created_at::text as created_at
     from team_events
     where ($1 = '' or showroom = $1 or showroom in ('both', ''))
       and ($2 = '' or kind = $2)
     order by created_at desc, id desc
     limit 200`,
    [room, filter],
  );
  return rows.map((row) => ({
    id: row.id,
    kind: row.kind,
    actorName: row.actor_name,
    showroom: row.showroom,
    summary: row.summary,
    createdAt: row.created_at,
  }));
}

export async function readRevision(): Promise<string> {
  const rows = await sql<{ revision: string }>("select revision::text as revision from sync_clock where id = 1");
  return rows[0]?.revision ?? "";
}

export async function touchPresence(input: {
  clientId: string;
  name: string;
  showroom: string;
  section: string;
  offline: boolean;
}): Promise<PresencePerson[]> {
  const clientId = input.clientId;
  if (!/^[A-Za-z0-9_-]{8,80}$/.test(clientId)) return listPresence();
  if (input.offline) {
    await sql("delete from presence where client_id = $1", [clientId]);
  } else {
    const name = cleanName(input.name);
    const showroom = input.showroom === "lpl" || input.showroom === "lph" ? input.showroom : "";
    const section = SECTIONS.has(input.section) ? input.section : "";
    if (name && showroom && section) {
      await sql(
        `insert into presence (client_id, name, showroom, section, last_seen)
         values ($1, $2, $3, $4, now())
         on conflict (client_id) do update
         set name = excluded.name, showroom = excluded.showroom, section = excluded.section, last_seen = now()`,
        [clientId, name, showroom, section],
      );
    }
  }
  await sql("delete from presence where last_seen < now() - interval '1 day'");
  return listPresence();
}

async function listPresence(): Promise<PresencePerson[]> {
  const rows = await sql<{ name: string; showroom: string; section: string }>(
    `select name, showroom, section
     from presence
     where last_seen > now() - interval '45 seconds'
     order by last_seen desc`,
  );
  const seen = new Set<string>();
  const people: PresencePerson[] = [];
  for (const row of rows) {
    const key = row.name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    people.push({ name: row.name, showroom: row.showroom, section: row.section });
  }
  people.sort((left, right) => left.name.localeCompare(right.name));
  return people;
}
