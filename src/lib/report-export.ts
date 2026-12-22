import { longDate } from "./model";
import { canonicalName, eveningSummary, showroomLabel, type DailyReport, type ReportTask } from "./reports";

const WIDTH = 560;
const SCALE = 2;
const CARD = "#ffffff";
const INK = "#16202a";
const MUTED = "#5b6777";
const LINE = "#e2e6ec";
const ACCENT = "#2a5c63";
const GOLD = "#6b4e0d";
const TERRACOTTA = "#8a3d22";
const SLATE = "#5b6777";

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0] ?? "";
  for (const word of words.slice(1)) {
    const next = `${current} ${word}`;
    if (ctx.measureText(next).width <= maxWidth) current = next;
    else {
      lines.push(current);
      current = word;
    }
  }
  lines.push(current);
  return lines;
}

function pillColor(showroom: ReportTask["showroom"]): string {
  if (showroom === "lpl") return GOLD;
  if (showroom === "lph") return TERRACOTTA;
  return SLATE;
}

export async function renderReportPng(report: DailyReport, tab: "morning" | "evening", dayCounts: Record<string, number>): Promise<Blob> {
  const tasks = tab === "morning" ? report.morningTasks : report.eveningTasks;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not draw that report.");

  const display = getComputedStyle(document.body).getPropertyValue("--font-display").trim() || "Georgia, serif";
  const sans = getComputedStyle(document.body).fontFamily || "sans-serif";
  const pad = 28;
  const inner = WIDTH - pad * 2;

  ctx.font = `600 16px ${sans}`;
  let height = 168;
  for (const task of tasks) {
    ctx.font = `600 16px ${sans}`;
    height += wrapText(ctx, task.title, inner - 8).length * 22 + 36;
    const note = tab === "morning" ? task.note : task.resultNote;
    if (note) {
      ctx.font = `400 13px ${sans}`;
      height += wrapText(ctx, note, inner - 8).length * 18 + 8;
    }
    height += 16;
  }
  height += 64;

  canvas.width = WIDTH * SCALE;
  canvas.height = Math.ceil(height * SCALE);
  ctx.scale(SCALE, SCALE);
  ctx.fillStyle = CARD;
  ctx.fillRect(0, 0, WIDTH, height);
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, WIDTH - 1, height - 1);

  ctx.fillStyle = ACCENT;
  ctx.font = `600 11px ${sans}`;
  ctx.fillText(tab === "morning" ? "LPH-MARKETING · MORNING PLAN" : "LPH-MARKETING · EVENING REPORT", pad, 36);
  ctx.fillStyle = INK;
  ctx.font = `600 28px ${display}`;
  ctx.fillText(canonicalName(report.ownerEmail, report.ownerName) || "Team member", pad, 74);
  ctx.fillStyle = MUTED;
  ctx.font = `400 14px ${sans}`;
  ctx.fillText(longDate(report.date), pad, 100);

  let y = 132;
  if (tasks.length === 0) {
    ctx.fillStyle = MUTED;
    ctx.font = `400 14px ${sans}`;
    ctx.fillText(tab === "morning" ? "No morning tasks yet." : "No evening results yet.", pad, y);
    y += 28;
  }

  for (const task of tasks) {
    ctx.fillStyle = pillColor(task.showroom);
    ctx.font = `600 11px ${sans}`;
    const pill = showroomLabel(task.showroom);
    ctx.fillText(pill, pad, y);
    let x = pad + ctx.measureText(pill).width + 12;
    if (task.format) {
      ctx.fillStyle = MUTED;
      ctx.fillText(task.format, x, y);
      x += ctx.measureText(task.format).width + 12;
    }
    const day = task.calendarPostId ? dayCounts[task.calendarPostId] ?? 0 : 0;
    if (day > 0) {
      ctx.fillStyle = INK;
      ctx.fillText(`Day ${day}`, x, y);
    }
    y += 22;
    ctx.fillStyle = INK;
    ctx.font = `600 16px ${sans}`;
    for (const line of wrapText(ctx, task.title, inner)) {
      ctx.fillText(line, pad, y);
      y += 22;
    }
    if (tab === "evening" && task.status) {
      ctx.fillStyle = MUTED;
      ctx.font = `600 12px ${sans}`;
      ctx.fillText(task.status, pad, y);
      y += 18;
    }
    const note = tab === "morning" ? task.note : task.resultNote;
    if (note) {
      ctx.fillStyle = MUTED;
      ctx.font = `400 13px ${sans}`;
      for (const line of wrapText(ctx, note, inner)) {
        ctx.fillText(line, pad, y);
        y += 18;
      }
    }
    y += 14;
    ctx.strokeStyle = LINE;
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(WIDTH - pad, y);
    ctx.stroke();
    y += 18;
  }

  ctx.fillStyle = INK;
  ctx.font = `600 13px ${sans}`;
  const footer =
    tab === "evening"
      ? eveningSummary(tasks) || `${tasks.length} task${tasks.length === 1 ? "" : "s"}`
      : `${tasks.length} task${tasks.length === 1 ? "" : "s"} planned`;
  ctx.fillText(footer, pad, height - 28);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Could not create that PNG.");
  return blob;
}

export function reportFileName(report: DailyReport, tab: "morning" | "evening"): string {
  const who = (canonicalName(report.ownerEmail, report.ownerName) || "report").replace(/\s+/g, "-").toLowerCase();
  return `${report.date}-${who}-${tab === "morning" ? "morning-plan" : "evening-report"}.png`;
}

export async function copyReportPng(blob: Blob): Promise<boolean> {
  if (!navigator.clipboard || typeof ClipboardItem === "undefined") return false;
  await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
  return true;
}

export async function saveOrShareReportPng(blob: Blob, filename: string): Promise<"shared" | "saved"> {
  const file = new File([blob], filename, { type: "image/png" });
  const mobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth <= 500;
  if (mobile && navigator.share && navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], title: filename });
    return "shared";
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
  return "saved";
}
