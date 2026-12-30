import { readSheet } from "read-excel-file/node";
import type { SheetData } from "read-excel-file/node";
import writeXlsxFile from "write-excel-file/node";
import { istDateKey } from "@/lib/dates";
import { query, queryOne, execute, type Row } from "@/lib/db";
import { slugify, syncIpoEvents, ensureTimeline } from "@/lib/admin";
import type { SheetField, SheetResource, SheetReport, SheetRowResult } from "./sheet-types";

/**
 * Excel in / Excel out for the admin sections, so a season of IPOs (or a batch
 * of FAQs, podcasts, glossary terms…) is typed into one spreadsheet instead of
 * one form per row.
 *
 * The column list is fixed per resource (see SHEET_RESOURCES) and every column
 * name is a real database column from that fixed list — never user input — so
 * the backtick-wrapped identifiers below are injection-safe and every value is
 * passed as a bound parameter.
 *
 * One deliberate rule, inherited from the ported importer: an EMPTY CELL means "this
 * column is not part of this upload" and leaves the stored value untouched,
 * while a filled cell updates it. That way a sheet carrying only dates never
 * wipes every description on the site. To create a brand-new row the identity
 * column (or the title column) must be filled.
 */

const MAX_SHEET_BYTES = 4 * 1024 * 1024;
const MAX_SHEET_ROWS = 2000;

const TRUTHY_CELLS = new Set(["yes", "y", "true", "on", "1", "haan", "t"]);
const FALSY_CELLS = new Set(["no", "n", "false", "off", "0", "nahi", "f"]);

/** What one spreadsheet cell can hold once read. */
type Cell = string | number | boolean | Date | null;

export class SheetError extends Error {}

// ---------------------------------------------------------------------------
// Resource schema (fixed — column names map 1:1 to db/schema.sql)
// ---------------------------------------------------------------------------

const f = (
  name: string,
  header: string,
  type: SheetField["type"],
  extra: Partial<SheetField> = {}
): SheetField => ({ name, header, type, ...extra });

export const SHEET_RESOURCES: Record<string, SheetResource> = {
  ipos: {
    key: "ipos",
    label: "IPOs",
    table: "ipos",
    identity: "slug",
    titleField: "name",
    fields: [
      f("name", "Company name", "text", { required: true, width: 30 }),
      f("slug", "Slug", "text", { width: 28 }),
      f("category", "Category", "select", { options: ["mainboard", "sme"], width: 12 }),
      f("status", "Status", "select", { options: ["upcoming", "open", "closed", "listed"], width: 12 }),
      f("industry", "Industry", "text", { width: 16 }),
      f("tag", "Tag", "select", { options: ["hot", "new", "trending", "value", "tech"], width: 10 }),
      f("price_min", "Price min", "number", { width: 12 }),
      f("price_max", "Price max", "number", { width: 12 }),
      f("lot_size", "Lot size", "number", { width: 10 }),
      f("issue_size_cr", "Issue size (Cr)", "number", { width: 14 }),
      f("open_date", "Open date", "date", { width: 14 }),
      f("close_date", "Close date", "date", { width: 14 }),
      f("allotment_date", "Allotment date", "date", { width: 14 }),
      f("listing_date", "Listing date", "date", { width: 14 }),
      f("drhp_filed", "DRHP filed", "boolean", { width: 12 }),
      f("watchlist", "Watchlist", "boolean", { width: 12 }),
      f("website", "Website", "text", { width: 24 }),
      f("registrar", "Registrar", "text", { width: 18 }),
      f("registrar_url", "Registrar URL", "text", { width: 26 }),
      f("logo_url", "Logo URL", "text", { width: 26 }),
      f("about", "About", "textarea", { width: 44 }),
      f("seo_title", "SEO title", "text", { width: 30 }),
      f("seo_description", "SEO description", "textarea", { width: 40 }),
    ],
  },
  news: {
    key: "news",
    label: "News",
    table: "news",
    identity: "slug",
    titleField: "title",
    fields: [
      f("title", "Title", "text", { required: true, width: 34 }),
      f("slug", "Slug", "text", { width: 30 }),
      f("category", "Category", "select", { options: ["ipo", "finance", "market"], width: 12 }),
      f("published_at", "Published at", "datetime", { width: 20 }),
      f("status", "Published", "boolean", { width: 12 }),
      f("image_url", "Image URL", "text", { width: 28 }),
      f("excerpt", "Excerpt", "textarea", { width: 40 }),
      f("content", "Content", "richtext", { width: 50 }),
    ],
  },
  podcasts: {
    key: "podcasts",
    label: "Podcasts",
    table: "podcasts",
    identity: "episode_no",
    titleField: "title",
    fields: [
      f("episode_no", "Episode no", "number", { required: true, width: 12 }),
      f("title", "Title", "text", { required: true, width: 34 }),
      f("published_on", "Published on", "date", { width: 14 }),
      f("duration_min", "Duration (min)", "number", { width: 14 }),
      f("category", "Category", "text", { width: 16 }),
      f("host", "Host", "text", { width: 18 }),
      f("featured", "Featured", "boolean", { width: 12 }),
      f("status", "Published", "boolean", { width: 12 }),
      f("youtube_url", "YouTube URL", "text", { width: 30 }),
      f("instagram_url", "Instagram URL", "text", { width: 30 }),
      f("audio_url", "Audio URL", "text", { width: 30 }),
      f("description", "Description", "textarea", { width: 44 }),
    ],
  },
  faqs: {
    key: "faqs",
    label: "FAQs",
    table: "faqs",
    identity: "question",
    titleField: "question",
    fields: [
      f("question", "Question", "text", { required: true, width: 40 }),
      f("answer", "Answer", "richtext", { required: true, width: 50 }),
      f("sort_order", "Sort order", "number", { width: 12 }),
      f("status", "Published", "boolean", { width: 12 }),
    ],
  },
  glossary: {
    key: "glossary",
    label: "Glossary",
    table: "glossary",
    identity: "slug",
    titleField: "term",
    fields: [
      f("term", "Term", "text", { required: true, width: 26 }),
      f("slug", "Slug", "text", { width: 26 }),
      f("definition", "Definition", "richtext", { required: true, width: 50 }),
      f("grp", "Group", "text", { width: 20 }),
      f("sort_order", "Sort order", "number", { width: 12 }),
      f("status", "Published", "boolean", { width: 12 }),
    ],
  },
  learn: {
    key: "learn",
    label: "IPO Basics",
    table: "learn",
    identity: "slug",
    titleField: "title",
    fields: [
      f("title", "Title", "text", { required: true, width: 34 }),
      f("slug", "Slug", "text", { width: 30 }),
      f("type", "Type", "select", { options: ["basics"], width: 10 }),
      f("sort_order", "Sort order", "number", { width: 12 }),
      f("status", "Published", "boolean", { width: 12 }),
      f("content", "Content", "richtext", { width: 50 }),
    ],
  },
};

export function getSheetResource(key: string): SheetResource {
  const resource = SHEET_RESOURCES[key];
  if (!resource) throw new SheetError(`Unknown section: ${key}`);
  return resource;
}

// ---------------------------------------------------------------------------
// Header matching
// ---------------------------------------------------------------------------

function normalizeHeader(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/** Header text / column name -> field. */
function columnIndex(resource: SheetResource): Map<string, SheetField> {
  const index = new Map<string, SheetField>();
  for (const field of resource.fields) {
    for (const key of [field.header, field.name]) index.set(normalizeHeader(key), field);
  }
  return index;
}

function cellToText(value: Cell): string {
  if (value == null) return "";
  if (value instanceof Date) return istDateKey(value) ?? "";
  if (typeof value === "boolean") return value ? "yes" : "no";
  return String(value).trim();
}

// ---------------------------------------------------------------------------
// Cell -> stored value
// ---------------------------------------------------------------------------

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/** Excel cell -> the value to bind into SQL, or a message naming the bad cell. */
function normaliseCell(field: SheetField, raw: Cell): { value: unknown } | { error: string } {
  switch (field.type) {
    case "date":
      return dateCell(field, raw);
    case "datetime":
      return datetimeCell(field, raw);
    case "boolean":
      return booleanCell(field, raw);
    case "select":
      return selectCell(field, raw);
    case "number":
      return numberCell(field, raw);
    default:
      return { value: cellToText(raw) };
  }
}

function dateCell(field: SheetField, raw: Cell): { value: unknown } | { error: string } {
  if (raw instanceof Date) {
    const key = istDateKey(raw);
    if (key) return { value: key };
    return { error: `${field.header}: date cell padhi ja saki par samajh nahi aayi.` };
  }
  const text = cellToText(raw);
  if (!text) return { value: null };

  const iso = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (iso) return { value: `${iso[1]}-${pad(Number(iso[2]))}-${pad(Number(iso[3]))}` };

  const dmy = text.match(/^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{2,4})$/);
  if (dmy) {
    const day = Number(dmy[1]);
    const month = Number(dmy[2]);
    const year = dmy[3].length === 2 ? 2000 + Number(dmy[3]) : Number(dmy[3]);
    if (day >= 1 && day <= 31 && month >= 1 && month <= 12) return { value: `${year}-${pad(month)}-${pad(day)}` };
  }

  const parsed = new Date(text);
  if (!Number.isNaN(parsed.getTime())) {
    const key = istDateKey(parsed);
    if (key) return { value: key };
  }
  return { error: `${field.header}: "${text}" date nahi hai. 2026-03-11 ya 11/03/2026 (din/maheena/saal) likho.` };
}

function datetimeCell(field: SheetField, raw: Cell): { value: unknown } | { error: string } {
  if (raw instanceof Date) {
    const key = istDateKey(raw);
    const hh = pad(raw.getUTCHours());
    const mm = pad(raw.getUTCMinutes());
    const ss = pad(raw.getUTCSeconds());
    if (key) return { value: `${key} ${hh}:${mm}:${ss}` };
    return { error: `${field.header}: datetime cell samajh nahi aayi.` };
  }
  const text = cellToText(raw);
  if (!text) return { value: null };
  const m = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  if (m) {
    const date = `${m[1]}-${pad(Number(m[2]))}-${pad(Number(m[3]))}`;
    const time = `${pad(Number(m[4] ?? 0))}:${m[5] ?? "00"}:${m[6] ?? "00"}`;
    return { value: `${date} ${time}` };
  }
  const parsed = new Date(text);
  if (!Number.isNaN(parsed.getTime())) {
    const key = istDateKey(parsed);
    if (key) return { value: `${key} ${pad(parsed.getUTCHours())}:${pad(parsed.getUTCMinutes())}:${pad(parsed.getUTCSeconds())}` };
  }
  return { error: `${field.header}: "${text}" datetime nahi hai. 2026-03-11 09:30 likho.` };
}

function booleanCell(field: SheetField, raw: Cell): { value: unknown } | { error: string } {
  const text = cellToText(raw).toLowerCase();
  if (TRUTHY_CELLS.has(text)) return { value: 1 };
  if (FALSY_CELLS.has(text)) return { value: 0 };
  return { error: `${field.header}: "yes" ya "no" likho (mila: ${text}).` };
}

function selectCell(field: SheetField, raw: Cell): { value: unknown } | { error: string } {
  const text = cellToText(raw);
  const wanted = normalizeHeader(text);
  const hit = (field.options ?? []).find((option) => normalizeHeader(option) === wanted);
  if (hit) return { value: hit };
  return { error: `${field.header}: "${text}" valid option nahi hai. (${(field.options ?? []).join(" / ")})` };
}

function numberCell(field: SheetField, raw: Cell): { value: unknown } | { error: string } {
  const text = cellToText(raw);
  if (text === "") return { value: null };
  if (typeof raw === "number") return { value: raw };
  const bare = text.replace(/[₹,%\s]/g, "");
  if (bare !== "" && !/^-?\d*\.?\d+$/.test(bare)) {
    return { error: `${field.header}: "${text}" number nahi hai. Sirf digits likho (₹ aur comma hata do).` };
  }
  return { value: Number(bare) };
}

// ---------------------------------------------------------------------------
// Parse
// ---------------------------------------------------------------------------

interface SheetRow {
  row: number;
  cells: { field: SheetField; value: unknown }[];
  errors: string[];
}

interface ParsedSheet {
  matched: number;
  ignored: string[];
  rows: SheetRow[];
  blankRows: number;
}

function parseSheet(resource: SheetResource, data: SheetData): ParsedSheet {
  if (!data.length) throw new SheetError("Sheet khaali hai — usme koi row nahi hai.");
  const index = columnIndex(resource);

  const headerRow = data.findIndex((row) => row.filter((cell) => cellToText(cell as Cell) !== "").length >= 2);
  if (headerRow === -1) {
    throw new SheetError('Sheet me header row nahi mila. Pehli row me column naam hone chahiye — "Download Excel" wali sheet hi use karo.');
  }

  const fields: (SheetField | null)[] = data[headerRow].map(
    (cell) => index.get(normalizeHeader(cellToText(cell as Cell))) ?? null
  );
  const ignored = data[headerRow]
    .map((cell) => cellToText(cell as Cell))
    .filter((text, position) => text !== "" && !fields[position]);

  const rows: SheetRow[] = [];
  let blankRows = 0;
  for (const [offset, sheetRow] of data.slice(headerRow + 1).entries()) {
    const cells: SheetRow["cells"] = [];
    const errors: string[] = [];
    for (const [position, field] of fields.entries()) {
      if (!field) continue;
      const cell = (sheetRow[position] ?? null) as Cell;
      if (cellToText(cell) === "") continue; // empty cell = leave untouched
      const normal = normaliseCell(field, cell);
      if ("error" in normal) errors.push(normal.error);
      else cells.push({ field, value: normal.value });
    }
    if (!cells.length) {
      blankRows += 1;
      continue;
    }
    rows.push({ row: headerRow + offset + 2, cells, errors });
  }

  return { matched: fields.filter(Boolean).length, ignored, rows, blankRows };
}

// ---------------------------------------------------------------------------
// Download: live records -> .xlsx
// ---------------------------------------------------------------------------

export async function buildSheetFile(
  key: string
): Promise<{ fileName: string; buffer: Buffer; rowCount: number }> {
  const resource = getSheetResource(key);
  const cols = resource.fields.map((field) => `\`${field.name}\``).join(", ");
  const rows = await query<Row>(
    `SELECT ${cols} FROM \`${resource.table}\` ORDER BY id LIMIT ${MAX_SHEET_ROWS}`
  );

  const header = resource.fields.map((field) => ({ value: field.header }));
  const data = rows.map((row) => resource.fields.map((field) => exportCell(field, row)));
  const buffer = await writeXlsxFile([header, ...data], {
    sheet: resource.label,
    columns: resource.fields.map((field) => ({ width: field.width ?? 20 })),
  }).toBuffer();

  const today = istDateKey(new Date()) ?? "sheet";
  return { fileName: `moneynaama-${key}-${today}.xlsx`, buffer, rowCount: rows.length };
}

function exportCell(field: SheetField, row: Row): { value: string | number | boolean } {
  const stored = row[field.name];
  if (field.type === "boolean") return { value: Number(stored) === 1 };
  if (field.type === "number") {
    const n = stored === null || stored === undefined || stored === "" ? null : Number(stored);
    return n === null || Number.isNaN(n) ? { value: "" } : { value: n };
  }
  if (stored === null || stored === undefined) return { value: "" };
  return { value: String(stored) };
}

// ---------------------------------------------------------------------------
// Import: sheet -> preview report / write
// ---------------------------------------------------------------------------

export async function runSheetImport(key: string, file: File | Blob, apply: boolean): Promise<SheetReport> {
  const resource = getSheetResource(key);
  const fileName = "name" in file && typeof file.name === "string" ? file.name : "sheet.xlsx";

  if (file.size === 0) throw new SheetError("File khaali hai — dobara save karke upload karo.");
  if (file.size > MAX_SHEET_BYTES) {
    throw new SheetError(`Sheet ${(file.size / 1024 / 1024).toFixed(1)} MB hai. 4 MB se chhoti rakho (images sheet me mat daalo).`);
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const data = await readSheet(buffer).catch(() => {
    throw new SheetError("Yeh Excel file padhi nahi ja saki. .xlsx format hi chalta hai — Google Sheets se download karte waqt Microsoft Excel (.xlsx) chuno.");
  });
  if (data.length - 1 > MAX_SHEET_ROWS) {
    throw new SheetError(`Sheet me ${data.length - 1} data rows hain. Maximum ${MAX_SHEET_ROWS}.`);
  }

  const sheet = parseSheet(resource, data);
  const report: SheetReport = {
    fileName,
    applied: apply,
    columns: sheet.matched,
    ignored: sheet.ignored,
    rowsWithoutData: sheet.blankRows,
    results: [],
    created: 0,
    updated: 0,
    unchanged: 0,
    failed: 0,
  };

  for (const row of sheet.rows) {
    const result = await applyRow(resource, row, apply);
    report.results.push(result);
    report[result.action] += 1;
  }

  return report;
}

/** Find the stored row a sheet row refers to: by identity first, then by title. */
async function findExisting(resource: SheetResource, values: Record<string, unknown>): Promise<Row | null> {
  const identityVal = values[resource.identity];
  if (identityVal !== undefined && identityVal !== null && String(identityVal).trim() !== "") {
    const byIdentity = await queryOne<Row>(
      `SELECT * FROM \`${resource.table}\` WHERE \`${resource.identity}\`=:v LIMIT 1`,
      { v: resource.identity === "episode_no" ? Number(identityVal) : String(identityVal).trim() }
    );
    if (byIdentity) return byIdentity;
  }
  const titleVal = values[resource.titleField];
  if (titleVal !== undefined && String(titleVal).trim() !== "") {
    const byTitle = await queryOne<Row>(
      `SELECT * FROM \`${resource.table}\` WHERE \`${resource.titleField}\`=:v LIMIT 1`,
      { v: String(titleVal).trim() }
    );
    if (byTitle) return byTitle;
  }
  return null;
}

async function applyRow(resource: SheetResource, row: SheetRow, apply: boolean): Promise<SheetRowResult> {
  const label =
    cellLabel(resource, row) || `row ${row.row}`;

  if (row.errors.length) {
    return { row: row.row, label, action: "failed", changed: [], error: row.errors.join(" · ") };
  }

  const values: Record<string, unknown> = {};
  for (const { field, value } of row.cells) values[field.name] = value;

  // Auto-slug from the title when the resource keys on a slug and none was given.
  if (resource.identity === "slug" && !values.slug && values[resource.titleField]) {
    values.slug = slugify(String(values[resource.titleField]));
  }

  const existing = await findExisting(resource, values);

  if (!existing) {
    // Creating a new row — every required field must be present in the sheet.
    const missing = resource.fields
      .filter((field) => field.required && (values[field.name] === undefined || values[field.name] === null || values[field.name] === ""))
      .map((field) => field.header);
    if (missing.length) {
      return { row: row.row, label, action: "failed", changed: [], error: `Nayi entry ke liye zaroori: ${missing.join(", ")}` };
    }
    if (!apply) {
      return { row: row.row, label, action: "created", changed: Object.keys(values), error: null };
    }
    const err = await insertRow(resource, values);
    if (err) return { row: row.row, label, action: "failed", changed: [], error: err };
    return { row: row.row, label, action: "created", changed: Object.keys(values), error: null };
  }

  // Updating — keep only columns whose value really differs from what is stored.
  const changed = resource.fields.filter(
    (field) => field.name in values && !sameValue(field, values[field.name], existing[field.name])
  );
  if (!changed.length) {
    return { row: row.row, label, action: "unchanged", changed: [], error: null };
  }
  if (!apply) {
    return { row: row.row, label, action: "updated", changed: changed.map((c) => c.header), error: null };
  }
  const patch: Record<string, unknown> = {};
  for (const field of changed) patch[field.name] = values[field.name];
  const err = await updateRow(resource, Number(existing.id), patch);
  if (err) return { row: row.row, label, action: "failed", changed: [], error: err };
  return { row: row.row, label, action: "updated", changed: changed.map((c) => c.header), error: null };
}

function cellLabel(resource: SheetResource, row: SheetRow): string {
  const title = row.cells.find(({ field }) => field.name === resource.titleField)?.value;
  if (title) return String(title);
  const identity = row.cells.find(({ field }) => field.name === resource.identity)?.value;
  return identity ? String(identity) : "";
}

function sameValue(field: SheetField, next: unknown, stored: unknown): boolean {
  if (field.type === "boolean") return Number(next) === Number(stored ?? 0);
  if (field.type === "number") {
    if (next === null || next === undefined || next === "") return stored === null || stored === undefined || stored === "";
    return Number(next) === Number(stored);
  }
  if (field.type === "date") return (istDateKey(next as string) ?? "") === (istDateKey(stored as string) ?? "");
  if (next === null || next === undefined) return stored === null || stored === undefined || stored === "";
  return String(next) === String(stored ?? "");
}

async function insertRow(resource: SheetResource, values: Record<string, unknown>): Promise<string | null> {
  try {
    // Column defaults for NOT NULL columns the sheet may not carry.
    const withDefaults: Record<string, unknown> = { ...values };
    if (resource.table === "news" && !withDefaults.published_at) {
      withDefaults.published_at = nowDateTime();
    }
    if (resource.table === "podcasts" && !withDefaults.published_on) {
      withDefaults.published_on = istDateKey(new Date());
    }
    if (resource.table === "ipos" && !withDefaults.slug) {
      withDefaults.slug = slugify(String(withDefaults.name ?? "")) || `ipo-${Date.now()}`;
    }
    for (const table of ["glossary", "learn"] as const) {
      if (resource.table === table && !withDefaults.slug) {
        withDefaults.slug = slugify(String(withDefaults[resource.titleField] ?? "")) || `${table}-${Date.now()}`;
      }
    }
    // A slug must be unique — if the auto-slug collides, suffix it.
    if ("slug" in withDefaults && withDefaults.slug) {
      const clash = await queryOne(`SELECT id FROM \`${resource.table}\` WHERE slug=:s`, { s: String(withDefaults.slug) });
      if (clash) withDefaults.slug = `${withDefaults.slug}-${Date.now().toString(36)}`;
    }

    const cols = Object.keys(withDefaults);
    const sql = `INSERT INTO \`${resource.table}\` (${cols.map((c) => `\`${c}\``).join(", ")})
                 VALUES (${cols.map((c) => `:${c}`).join(", ")})`;
    const res = await execute(sql, withDefaults);
    await afterSave(resource, Number(res.insertId), withDefaults);
    return null;
  } catch (e) {
    return (e as Error).message;
  }
}

async function updateRow(resource: SheetResource, id: number, patch: Record<string, unknown>): Promise<string | null> {
  try {
    const cols = Object.keys(patch);
    const sql = `UPDATE \`${resource.table}\` SET ${cols.map((c) => `\`${c}\`=:${c}`).join(", ")} WHERE id=:rowid`;
    await execute(sql, { ...patch, rowid: id });
    await afterSave(resource, id, patch);
    return null;
  } catch (e) {
    return (e as Error).message;
  }
}

/** Keep derived tables in sync for IPO rows (calendar events + allotment timeline). */
async function afterSave(resource: SheetResource, id: number, values: Record<string, unknown>) {
  if (resource.table !== "ipos") return;
  const hasDates = ["open_date", "close_date", "allotment_date", "listing_date"].some((k) => k in values);
  if (hasDates) {
    const row = await queryOne<Row>(
      `SELECT open_date, close_date, allotment_date, listing_date FROM ipos WHERE id=:id`,
      { id }
    );
    if (row) {
      await syncIpoEvents(id, {
        open_date: (row.open_date as string) ?? null,
        close_date: (row.close_date as string) ?? null,
        allotment_date: (row.allotment_date as string) ?? null,
        listing_date: (row.listing_date as string) ?? null,
      });
    }
  }
  await ensureTimeline(id);
}

function nowDateTime(): string {
  const d = new Date();
  return `${istDateKey(d)} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
}
