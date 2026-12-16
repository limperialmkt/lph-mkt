import "server-only";
import { Workbook, type Cell, type Worksheet } from "exceljs";
import { HttpError } from "./http";
import {
  clip,
  isIsoDate,
  isStatus,
  monthTitle,
  parsePlatforms,
  type Platform,
  type PostInput,
  type Status,
} from "./model";

export type ParsedProduct = {
  role: string;
  usedOn: string;
  code: string;
  name: string;
  className: string;
  maker: string;
  sizeLabel: string;
  salesPrice: string;
  promotion: string;
  promoPrice: string;
  stockQty: string;
  agingDays: string;
  location: string;
  imageUrl: string;
  notes: string;
};

export type ParsedMonth = {
  year: number;
  month: number;
  title: string;
  themes: { label: string; summary: string }[];
  notes: string[];
  posts: PostInput[];
  products: ParsedProduct[];
};

export type ParsedFile = {
  months: ParsedMonth[];
  warnings: string[];
};

const BLOCKED = /cost|margin|cogs|profit|markup|wholesale/i;

type CellRead = { text: string; value: unknown };

function isoFromDate(date: Date): string | null {
  if (Number.isNaN(date.getTime())) return null;
  const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  return isIsoDate(iso) ? iso : null;
}

function isoFromSerial(serial: number): string | null {
  if (!Number.isFinite(serial) || serial < 20000 || serial > 80000) return null;
  const date = new Date(Date.UTC(1899, 11, 30) + Math.round(serial) * 86400000);
  return date.toISOString().slice(0, 10);
}

function readCell(cell: Cell): CellRead {
  const value = cell.value;
  let text = "";
  if (value == null) text = "";
  else if (value instanceof Date) text = isoFromDate(value) ?? "";
  else if (typeof value === "number") text = String(value);
  else if (typeof value === "string") text = value;
  else if (typeof value === "object") {
    const rich = value as { text?: string; hyperlink?: string; richText?: { text?: string }[]; result?: unknown };
    if (Array.isArray(rich.richText)) text = rich.richText.map((part) => part.text ?? "").join("");
    else if (typeof rich.text === "string") text = rich.text;
    else if ("result" in rich && rich.result != null) text = String(rich.result);
    if (typeof rich.hyperlink === "string" && !text.includes(rich.hyperlink)) {
      text = `${text}\n${rich.hyperlink}`.trim();
    }
  }
  const hyperlink = typeof cell.hyperlink === "string" ? cell.hyperlink : "";
  if (hyperlink && !text.includes(hyperlink)) text = `${text}\n${hyperlink}`.trim();
  return { text: text.replace(/\r\n/g, "\n").trim(), value };
}

function sheetMatrix(sheet: Worksheet): CellRead[][] {
  const rows: CellRead[][] = [];
  const lastRow = Math.min(sheet.rowCount || 0, 500);
  const lastCol = Math.min(Math.max(sheet.columnCount || 0, 12), 30);
  for (let rowIndex = 1; rowIndex <= lastRow; rowIndex += 1) {
    const row = sheet.getRow(rowIndex);
    const cells: CellRead[] = [];
    for (let column = 1; column <= lastCol; column += 1) cells.push(readCell(row.getCell(column)));
    rows.push(cells);
  }
  return rows;
}

function headerIndex(headers: string[], test: (header: string) => boolean): number {
  return headers.findIndex(test);
}

function norm(value: string): string {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

function dateFromCell(cell: CellRead | undefined): string | null {
  if (!cell) return null;
  if (cell.value instanceof Date) {
    const iso = isoFromDate(cell.value);
    if (iso) return iso;
  }
  if (typeof cell.value === "number") {
    const iso = isoFromSerial(cell.value);
    if (iso) return iso;
  }
  const text = cell.text.trim();
  if (isIsoDate(text.slice(0, 10))) return text.slice(0, 10);
  if (/^\d+(\.\d+)?$/.test(text)) {
    const iso = isoFromSerial(Number(text));
    if (iso) return iso;
  }
  const named = text.match(/^(\d{1,2})[\/\-\s]([A-Za-z]{3,9})[\/\-\s](\d{4})$/) ?? text.match(/^(\d{1,2})\s+([A-Za-z]{3,9})\s+(\d{4})$/);
  if (named) {
    const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
    const month = months.findIndex((item) => named[2].toLowerCase().startsWith(item));
    if (month >= 0) {
      const iso = `${named[3]}-${String(month + 1).padStart(2, "0")}-${String(Number(named[1])).padStart(2, "0")}`;
      if (isIsoDate(iso)) return iso;
    }
  }
  return null;
}

function statusFrom(raw: string, warnings: string[], rowLabel: string): Status {
  const cleaned = raw.trim();
  if (!cleaned) return "Planned";
  const found = (["Planned", "Designing", "Ready for review", "Approved", "Posted"] as const).find(
    (status) => status.toLowerCase() === cleaned.toLowerCase(),
  );
  if (found && isStatus(found)) return found;
  warnings.push(`${rowLabel}: status was saved as Planned.`);
  return "Planned";
}

function postsFromMatrix(rows: CellRead[][], warnings: string[]): PostInput[] {
  let headerAt = -1;
  let headers: string[] = [];
  rows.slice(0, 15).forEach((row, index) => {
    const candidate = row.map((cell) => norm(cell.text));
    const hits = [
      candidate.some((header) => header.includes("date")),
      candidate.some((header) => header.includes("theme") || header.includes("campaign")),
      candidate.some((header) => header.includes("platform")),
      candidate.some((header) => header.includes("product")),
      candidate.some((header) => header.includes("caption") || header.includes("khmer")),
    ].filter(Boolean).length;
    if (hits >= 3 && headerAt === -1) {
      headerAt = index;
      headers = candidate;
    }
  });
  if (headerAt < 0) return [];
  const column = {
    date: headerIndex(headers, (header) => header === "date" || header.startsWith("date ")),
    theme: headerIndex(headers, (header) => header.includes("theme") || header.includes("campaign")),
    pillar: headerIndex(headers, (header) => header.includes("pillar")),
    platforms: headerIndex(headers, (header) => header.includes("platform")),
    format: headerIndex(headers, (header) => header.includes("format")),
    product: headerIndex(headers, (header) => header.includes("product")),
    image: headerIndex(headers, (header) => header.includes("image") || header.includes("drive")),
    design: headerIndex(headers, (header) => header.includes("visual") || header.includes("design")),
    khmer: headerIndex(headers, (header) => header.includes("khmer")),
    english: headerIndex(headers, (header) => header.includes("english") || header.includes("gist")),
    hashtags: headerIndex(headers, (header) => header.includes("hashtag")),
    status: headerIndex(headers, (header) => header === "status" || header.startsWith("status ")),
  };
  if (column.date < 0) return [];
  const posts: PostInput[] = [];
  rows.slice(headerAt + 1).forEach((row, offset) => {
    const joined = row.map((cell) => cell.text).join("").trim();
    if (!joined) return;
    const iso = dateFromCell(row[column.date]);
    if (!iso) {
      if (row[column.date]?.text) warnings.push(`Row ${headerAt + offset + 2}: the date could not be read, so that row was skipped.`);
      return;
    }
    const product = column.product >= 0 ? clip(row[column.product]?.text ?? "", 2000) : "";
    const images = column.image >= 0 ? clip(row[column.image]?.text ?? "", 4000) : "";
    posts.push({
      postDate: iso,
      theme: column.theme >= 0 ? clip(row[column.theme]?.text ?? "", 400) : "",
      pillar: column.pillar >= 0 ? clip(row[column.pillar]?.text ?? "", 120) : "",
      platforms: (column.platforms >= 0 ? parsePlatforms(row[column.platforms]?.text ?? "") : []) as Platform[],
      format: column.format >= 0 ? clip(row[column.format]?.text ?? "", 120) : "",
      productName: product.startsWith("—") ? "" : product,
      imageLinks: images.startsWith("—") ? "" : images,
      designDirection: column.design >= 0 ? clip(row[column.design]?.text ?? "", 4000) : "",
      captionKhmer: column.khmer >= 0 ? clip(row[column.khmer]?.text ?? "", 8000) : "",
      captionEnglish: column.english >= 0 ? clip(row[column.english]?.text ?? "", 8000) : "",
      hashtags: column.hashtags >= 0 ? clip(row[column.hashtags]?.text ?? "", 1000) : "",
      status: statusFrom(column.status >= 0 ? (row[column.status]?.text ?? "") : "", warnings, `Row ${headerAt + offset + 2}`),
      ownerName: "",
    });
  });
  return posts;
}

function blank(value: string): string {
  const trimmed = value.trim();
  return trimmed === "—" || trimmed === "-" || trimmed === "–" ? "" : trimmed;
}

function productsFromMatrix(rows: CellRead[][], warnings: string[]): ParsedProduct[] {
  let headerAt = -1;
  let headers: string[] = [];
  let skipped = false;
  rows.slice(0, 15).forEach((row, index) => {
    const candidate = row.map((cell) => norm(cell.text));
    const looks =
      candidate.some((header) => header.includes("code")) &&
      candidate.some((header) => header.includes("name") || header.includes("item")) &&
      !candidate.some((header) => header.includes("caption"));
    if (looks && headerAt === -1) {
      headerAt = index;
      headers = candidate;
    }
  });
  if (headerAt < 0) return [];
  const fields = headers.map((header) => {
    if (!header) return "";
    if (BLOCKED.test(header)) {
      skipped = true;
      return "";
    }
    if (header.includes("price promotion") || header.includes("promo price")) return "promoPrice";
    if (header.includes("promotion")) return "promotion";
    if (header.includes("sales price") || header.includes("actual sales") || header === "price") return "salesPrice";
    if (header.includes("image")) return "imageUrl";
    if (header.includes("stock")) return "stockQty";
    if (header.includes("aging") && !header.includes("aged")) return "agingDays";
    if (header.includes("location")) return "location";
    if (header.includes("code")) return "code";
    if (header.includes("class")) return "className";
    if (header.includes("brand") || header.includes("maker")) return "maker";
    if (header.includes("size")) return "sizeLabel";
    if (header === "role") return "role";
    if (header.includes("used")) return "usedOn";
    if (header.includes("note")) return "notes";
    if (header.includes("item") || header.includes("name")) return "name";
    return "";
  });
  if (skipped) warnings.push("Extra columns were skipped.");
  const products: ParsedProduct[] = [];
  for (const row of rows.slice(headerAt + 1)) {
    const record: Record<string, string> = {};
    fields.forEach((field, index) => {
      if (!field || record[field]) return;
      record[field] = blank(row[index]?.text ?? "");
    });
    if (!record.name) continue;
    products.push({
      role: clip(record.role ?? "", 40),
      usedOn: clip(record.usedOn ?? "", 40),
      code: clip(record.code ?? "", 80),
      name: clip(record.name, 300),
      className: clip(record.className ?? "", 120),
      maker: clip(record.maker ?? "", 160),
      sizeLabel: clip(record.sizeLabel ?? "", 400),
      salesPrice: clip(record.salesPrice ?? "", 40),
      promotion: clip(record.promotion ?? "", 40),
      promoPrice: clip(record.promoPrice ?? "", 40),
      stockQty: clip(record.stockQty ?? "", 40),
      agingDays: clip(record.agingDays ?? "", 40),
      location: clip(record.location ?? "", 120),
      imageUrl: clip(record.imageUrl ?? "", 2000),
      notes: clip(record.notes ?? "", 500),
    });
    if (products.length > 500) throw new HttpError(400, "That shortlist is too long.");
  }
  return products;
}

function overviewFromMatrix(rows: CellRead[][]): { themes: { label: string; summary: string }[]; notes: string[] } {
  let mode: "none" | "weeks" | "notes" = "none";
  const themes: { label: string; summary: string }[] = [];
  const notes: string[] = [];
  for (const row of rows) {
    const label = row[0]?.text.trim() ?? "";
    const summary = row[1]?.text.trim() ?? "";
    if (/weekly themes/i.test(label)) {
      mode = "weeks";
      continue;
    }
    if (/^posts by/i.test(label)) {
      mode = "none";
      continue;
    }
    if (/^notes$/i.test(label)) {
      mode = "notes";
      continue;
    }
    if (mode === "weeks" && label && !/^week$/i.test(label) && !/^total$/i.test(label)) {
      themes.push({ label: clip(label, 160), summary: clip(summary, 600) });
    }
    if (mode === "notes" && label) {
      const text = label.replace(/^•\s*/, "").trim();
      if (/cost|margin/i.test(text)) continue;
      if (/lp home/i.test(text) && /not included/i.test(text)) continue;
      notes.push(clip(text, 600));
    }
  }
  return { themes, notes };
}

function csvRows(text: string): CellRead[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          cell += '"';
          index += 1;
        } else quoted = false;
      } else cell += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (char !== "\r") cell += char;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows
    .filter((line) => line.some((value) => value.trim()))
    .map((line) => line.map((value) => ({ text: value.trim(), value })));
}

function assemble(posts: PostInput[], products: ParsedProduct[], overview: { themes: { label: string; summary: string }[]; notes: string[] }, warnings: string[]): ParsedFile {
  if (posts.length === 0) throw new HttpError(400, "No dated posts were found. Use the same columns as the January calendar.");
  if (posts.length > 400) throw new HttpError(400, "That file has more posts than this calendar accepts.");
  const groups = new Map<string, PostInput[]>();
  for (const post of posts) {
    const key = post.postDate.slice(0, 7);
    groups.set(key, [...(groups.get(key) ?? []), post]);
  }
  const single = groups.size === 1;
  if (!single && (products.length > 0 || overview.themes.length > 0)) {
    warnings.push("Product and theme sheets were used only when every post is in the same month.");
  }
  const months: ParsedMonth[] = [...groups.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, monthPosts]) => {
      const year = Number(key.slice(0, 4));
      const month = Number(key.slice(5, 7));
      return {
        year,
        month,
        title: monthTitle(year, month),
        themes: single ? overview.themes : [],
        notes: single ? overview.notes : [],
        posts: monthPosts,
        products: single ? products : [],
      };
    });
  return { months, warnings };
}

export async function parseSpreadsheet(bytes: Buffer, filename: string): Promise<ParsedFile> {
  const warnings: string[] = [];
  const lower = filename.toLowerCase();
  if (lower.endsWith(".csv") || (bytes[0] !== 0x50 && bytes[1] !== 0x4b)) {
    const text = bytes.toString("utf8");
    return assemble(postsFromMatrix(csvRows(text), warnings), [], { themes: [], notes: [] }, warnings);
  }
  const workbook = new Workbook();
  await workbook.xlsx.load(bytes as never);
  const sheets = workbook.worksheets.map((sheet) => ({ name: sheet.name, rows: sheetMatrix(sheet) }));
  const calendars = sheets
    .map((sheet) => ({ sheet, posts: postsFromMatrix(sheet.rows, warnings) }))
    .filter((sheet) => sheet.posts.length > 0)
    .sort((left, right) => Number(/calendar/i.test(right.sheet.name)) - Number(/calendar/i.test(left.sheet.name)));
  if (calendars.length === 0) throw new HttpError(400, "No dated posts were found. Use the same columns as the January calendar.");
  const posts = calendars[0].posts;
  const productSheet = sheets.find((sheet) => /shortlist|product/i.test(sheet.name)) ?? sheets.find((sheet) => productsFromMatrix(sheet.rows, []).length > 0);
  const products = productSheet ? productsFromMatrix(productSheet.rows, warnings) : [];
  const overviewSheet = sheets.find((sheet) => /overview/i.test(sheet.name));
  const overview = overviewSheet ? overviewFromMatrix(overviewSheet.rows) : { themes: [], notes: [] };
  return assemble(posts, products, overview, warnings);
}
