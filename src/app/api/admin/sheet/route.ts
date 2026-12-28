import { withApi } from "@/lib/api-helpers";
import { NextRequest, NextResponse } from "next/server";
import { fail, ok, requireAuth } from "@/lib/api-helpers";
import { buildSheetFile, runSheetImport, getSheetResource, SheetError } from "@/lib/admin/sheet";

export const dynamic = "force-dynamic";

const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

/** GET /api/admin/sheet?resource=ipos -> download the live rows as .xlsx */
async function GET_handler(req: NextRequest) {
  const auth = await requireAuth({});
  if (auth.error) return fail(auth.error, auth.status);

  const key = req.nextUrl.searchParams.get("resource") ?? "";
  try {
    getSheetResource(key);
  } catch (e) {
    return fail(e instanceof SheetError ? e.message : "Unknown section", 400);
  }

  try {
    const { fileName, buffer, rowCount } = await buildSheetFile(key);
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": XLSX_MIME,
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "X-Row-Count": String(rowCount),
      },
    });
  } catch (e) {
    return fail(e instanceof SheetError ? e.message : "Sheet banayi nahi ja saki", 500);
  }
}

/** POST /api/admin/sheet (multipart: resource, mode=preview|apply, file) */
async function POST_handler(req: NextRequest) {
  const auth = await requireAuth({});
  if (auth.error) return fail(auth.error, auth.status);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail("Upload padha nahi ja saka — multipart form bhejo.", 400);
  }

  const key = String(form.get("resource") ?? "");
  const mode = String(form.get("mode") ?? "preview");
  const file = form.get("file");
  if (!(file instanceof Blob)) return fail("Koi .xlsx file nahi mili.", 400);

  try {
    getSheetResource(key);
  } catch (e) {
    return fail(e instanceof SheetError ? e.message : "Unknown section", 400);
  }

  try {
    const report = await runSheetImport(key, file, mode === "apply");
    return ok(report);
  } catch (e) {
    return fail(e instanceof SheetError ? e.message : "Import fail ho gaya", 500);
  }
}
export const GET = (...args: Parameters<typeof GET_handler>) => withApi(args[0], "GET", () => GET_handler(...args));
export const POST = (...args: Parameters<typeof POST_handler>) => withApi(args[0], "POST", () => POST_handler(...args));
