import { requestHasSession } from "../../../lib/gate";
import { assertSameOrigin, fail, HttpError, json } from "../../../lib/http";
import { isBrand } from "../../../lib/model";
import { importCalendar } from "../../../lib/repository";
import { parseSpreadsheet } from "../../../lib/sheet";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const blocked = assertSameOrigin(request);
    if (blocked) return blocked;
    if (!(await requestHasSession(request))) return json({ error: "Locked" }, 401);
    const form = await request.formData();
    const brand = form.get("brand");
    const modeValue = form.get("mode");
    const file = form.get("file");
    if (!isBrand(brand)) return json({ error: "Choose a showroom." }, 400);
    const mode = modeValue === "create" || modeValue === "append" || modeValue === "replace" ? modeValue : "preview";
    if (!(file instanceof File)) return json({ error: "Choose a spreadsheet." }, 400);
    if (file.size === 0) return json({ error: "That file is empty." }, 400);
    if (file.size > 8_000_000) return json({ error: "That spreadsheet is too large." }, 413);
    let parsed;
    try {
      parsed = await parseSpreadsheet(Buffer.from(await file.arrayBuffer()), file.name || "upload.xlsx");
    } catch (error) {
      if (error instanceof HttpError) throw error;
      throw new HttpError(400, "Could not read that spreadsheet. Save it as .xlsx and use the same columns.");
    }
    const actorName = form.get("actorName");
    const actor = typeof actorName === "string" ? actorName.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60) : "";
    const result = await importCalendar(brand, parsed, mode, actor);
    if ("conflict" in result) return json({ ...result, error: "That month already exists on this showroom." }, 409);
    return json(result);
  } catch (error) {
    return fail(error);
  }
}
