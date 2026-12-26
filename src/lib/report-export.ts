import {
  canonicalName,
  doneCount,
  hasKhmer,
  phnomPenhStamp,
  reportDateParts,
  showroomLabel,
  type DailyReport,
  type ReportTask,
} from "./reports";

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
const GOLD_BG = "rgba(184, 145, 40, 0.18)";
const TERRACOTTA_BG = "rgba(197, 106, 69, 0.16)";
const SLATE_BG = "#f1f4f8";

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const source = text.trim();
  if (!source) return [];
  const tokens = source.split(/(\s+)/).filter((part) => part.length > 0);
  const lines: string[] = [];
  let current = "";

  const pushChunk = (chunk: string) => {
    if (!chunk) return;
    if (!current) {
      current = chunk;
      return;
    }
    const next = `${current}${chunk}`;
    if (ctx.measureText(next).width <= maxWidth) current = next;
    else {
      lines.push(current.trimEnd());
      current = chunk.trimStart();
    }
  };

  for (const token of tokens) {
    if (ctx.measureText(token).width <= maxWidth) {
      pushChunk(token);
      continue;
    }
    if (current) {
      lines.push(current.trimEnd());
      current = "";
    }
    let piece = "";
    for (const char of token) {
      const next = `${piece}${char}`;
      if (piece && ctx.measureText(next).width > maxWidth) {
        lines.push(piece);
        piece = char;
      } else {
        piece = next;
      }
    }
    current = piece;
  }
  if (current.trim()) lines.push(current.trimEnd());
  return lines;
}

function showroomInk(showroom: ReportTask["showroom"]): string {
  if (showroom === "lpl") return GOLD;
  if (showroom === "lph") return TERRACOTTA;
  return SLATE;
}

function showroomFill(showroom: ReportTask["showroom"]): string {
  if (showroom === "lpl") return GOLD_BG;
  if (showroom === "lph") return TERRACOTTA_BG;
  return SLATE_BG;
}

function statusColors(status: string): { fill: string; ink: string } {
  if (status === "Done") return { fill: "#e8f2f3", ink: "#2a5c63" };
  if (status === "In progress") return { fill: "#eef3f8", ink: "#34556b" };
  if (status === "Pending review") return { fill: "#f7f0dc", ink: "#6b4e0d" };
  if (status === "Blocked") return { fill: "#f8ebe6", ink: "#8a3d22" };
  return { fill: SLATE_BG, ink: MUTED };
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawPill(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, fill: string, ink: string, font: string): number {
  ctx.font = font;
  const width = ctx.measureText(text).width + 16;
  const height = 18;
  roundRect(ctx, x, y - 13, width, height, 9);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.fillStyle = ink;
  ctx.fillText(text, x + 8, y);
  return width;
}

function titleFont(sans: string, khmer: string, title: string): string {
  return hasKhmer(title) ? `600 16px ${khmer}, ${sans}` : `600 16px ${sans}`;
}

function noteFont(sans: string, khmer: string, note: string): string {
  return hasKhmer(note) ? `italic 400 13px ${khmer}, ${sans}` : `italic 400 13px ${sans}`;
}

export async function renderReportPng(report: DailyReport, tab: "morning" | "evening", dayCounts: Record<string, number>): Promise<Blob> {
  const tasks = tab === "morning" ? report.morningTasks : report.eveningTasks;
  await document.fonts.ready.catch(() => undefined);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not draw that report.");

  const display = getComputedStyle(document.body).getPropertyValue("--font-display").trim() || "Georgia, serif";
  const sans = getComputedStyle(document.body).fontFamily || "sans-serif";
  const khmer =
    getComputedStyle(document.body).getPropertyValue("--font-khmer").trim() ||
    getComputedStyle(document.body).getPropertyValue("--font-khmer-fallback").trim() ||
    "sans-serif";
  const pad = 32;
  const inner = WIDTH - pad * 2 - 46;
  const parts = reportDateParts(report.date);
  const submittedAt = tab === "morning" ? report.morningSubmittedAt : report.eveningSubmittedAt;

  let height = 168;
  if (tab === "evening") height += 36;
  else height += 22;
  if (tasks.length === 0) height += 36;
  for (const task of tasks) {
    ctx.font = titleFont(sans, khmer, task.title);
    height += 28;
    height += wrapText(ctx, task.title, inner).length * 22;
    if (tab === "evening" && task.status) height += 26;
    const note = tab === "morning" ? task.note : task.resultNote;
    if (note) {
      ctx.font = noteFont(sans, khmer, note);
      height += wrapText(ctx, note, inner).length * 18 + 6;
    }
    height += 22;
  }
  height += 58;

  canvas.width = WIDTH * SCALE;
  canvas.height = Math.ceil(height * SCALE);
  ctx.scale(SCALE, SCALE);
  ctx.fillStyle = CARD;
  ctx.fillRect(0, 0, WIDTH, height);
  ctx.fillStyle = ACCENT;
  ctx.fillRect(0, 0, 6, height);
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, WIDTH - 1, height - 1);

  ctx.fillStyle = ACCENT;
  ctx.font = `600 52px ${display}`;
  ctx.fillText(parts.day, pad, 78);
  ctx.font = `600 12px ${sans}`;
  ctx.fillText(parts.month, pad, 98);
  ctx.fillStyle = MUTED;
  ctx.font = `400 12px ${sans}`;
  ctx.fillText(parts.weekday, pad, 116);

  ctx.fillStyle = ACCENT;
  ctx.font = `600 11px ${sans}`;
  ctx.fillText(tab === "morning" ? "MORNING PLAN" : "EVENING RESULTS", 148, 42);
  ctx.fillStyle = INK;
  ctx.font = `600 26px ${display}`;
  const name = canonicalName(report.ownerEmail, report.ownerName) || "Team member";
  ctx.fillText(name, 148, 74);
  ctx.fillStyle = MUTED;
  ctx.font = `500 12px ${sans}`;
  ctx.fillText("LPH-Marketing", 148, 96);

  ctx.strokeStyle = LINE;
  ctx.beginPath();
  ctx.moveTo(pad, 136);
  ctx.lineTo(WIDTH - pad, 136);
  ctx.stroke();

  let y = 160;
  if (tab === "evening") {
    const done = doneCount(tasks);
    ctx.fillStyle = INK;
    ctx.font = `600 13px ${sans}`;
    ctx.fillText(`${done} of ${tasks.length} done`, pad, y);
    const barX = pad + 118;
    const barW = WIDTH - pad - barX;
    roundRect(ctx, barX, y - 10, barW, 8, 4);
    ctx.fillStyle = "#e8f2f3";
    ctx.fill();
    if (tasks.length > 0 && done > 0) {
      roundRect(ctx, barX, y - 10, Math.max(8, (barW * done) / tasks.length), 8, 4);
      ctx.fillStyle = ACCENT;
      ctx.fill();
    }
    y += 32;
  } else {
    ctx.fillStyle = MUTED;
    ctx.font = `500 12px ${sans}`;
    ctx.fillText(`${tasks.length} planned`, pad, y);
    y += 24;
  }

  if (tasks.length === 0) {
    ctx.fillStyle = MUTED;
    ctx.font = `400 14px ${sans}`;
    ctx.fillText(tab === "morning" ? "No morning tasks yet." : "No evening results yet.", pad, y);
    y += 28;
  }

  tasks.forEach((task, index) => {
    ctx.fillStyle = ACCENT;
    ctx.font = `600 22px ${display}`;
    ctx.fillText(String(index + 1).padStart(2, "0"), pad, y + 6);
    const bodyX = pad + 46;
    let tagX = bodyX;
    ctx.font = `700 11px ${sans}`;
    const pill = showroomLabel(task.showroom);
    tagX += drawPill(ctx, pill, tagX, y, showroomFill(task.showroom), showroomInk(task.showroom), `700 11px ${sans}`) + 8;
    if (task.format) {
      ctx.fillStyle = MUTED;
      ctx.font = `500 11px ${sans}`;
      ctx.fillText(task.format, tagX, y);
      tagX += ctx.measureText(task.format).width + 10;
    }
    const day = task.calendarPostId ? dayCounts[task.calendarPostId] ?? 0 : 0;
    if (day > 0) {
      drawPill(ctx, `Day ${day}`, tagX, y, "#e8f2f3", ACCENT, `700 11px ${sans}`);
    }
    y += 24;
    ctx.fillStyle = INK;
    ctx.font = titleFont(sans, khmer, task.title);
    for (const line of wrapText(ctx, task.title, inner)) {
      ctx.fillText(line, bodyX, y);
      y += 22;
    }
    if (tab === "evening" && task.status) {
      const colors = statusColors(task.status);
      drawPill(ctx, task.status, bodyX, y, colors.fill, colors.ink, `700 11px ${sans}`);
      y += 24;
    }
    const note = tab === "morning" ? task.note : task.resultNote;
    if (note) {
      ctx.fillStyle = MUTED;
      ctx.font = noteFont(sans, khmer, note);
      for (const line of wrapText(ctx, note, inner)) {
        ctx.fillText(line, bodyX, y);
        y += 18;
      }
    }
    y += 18;
  });

  ctx.strokeStyle = ACCENT;
  ctx.beginPath();
  ctx.moveTo(pad, height - 36);
  ctx.lineTo(pad + 42, height - 36);
  ctx.stroke();
  ctx.fillStyle = MUTED;
  ctx.font = `500 11px ${sans}`;
  const stamp = submittedAt ? `Submitted ${phnomPenhStamp(submittedAt)} ICT` : "Draft · not submitted";
  ctx.fillText(stamp, pad, height - 18);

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
