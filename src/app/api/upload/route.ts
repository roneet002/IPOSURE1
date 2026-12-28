import { withApi } from "@/lib/api-helpers";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextRequest } from "next/server";
import { fail, requireAuth } from "@/lib/api-helpers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Image upload for the admin rich-text editor.
 *
 * Files are written into `public/uploads/<folder>/` and served back at a relative `/uploads/...`
 * URL. That works both under `next dev` and a self-hosted `next start`, where `public/` is a real
 * writable directory on disk. src/lib/rich-text.ts keeps an image only when its src matches
 * `/uploads/` (or the project's own blob host), so a pasted third-party picture — the usual source
 * of a copyright claim — can never be stored even if this route is bypassed.
 *
 * The route is admin-gated: an anonymous caller gets a 401 before any byte is buffered.
 */

const MAX_BYTES = 3 * 1024 * 1024;
const UPLOADS_PER_WINDOW = 30;
const UPLOAD_WINDOW_MS = 10 * 60_000;
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};
const ALLOWED_FOLDER = new Set(["news", "ipos", "podcasts", "learn", "faqs", "glossary", "site", "misc"]);

/** Tiny in-memory per-admin throttle; one process, so a Map is enough. */
const hits = new Map<number, number[]>();
function throttled(userId: number): number | null {
  const now = Date.now();
  const recent = (hits.get(userId) ?? []).filter((t) => now - t < UPLOAD_WINDOW_MS);
  if (recent.length >= UPLOADS_PER_WINDOW) {
    hits.set(userId, recent);
    return Math.ceil((UPLOAD_WINDOW_MS - (now - recent[0])) / 1000);
  }
  recent.push(now);
  hits.set(userId, recent);
  return null;
}

function safeName(original: string, fallback: string): string {
  const base = (original || fallback)
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return base || fallback;
}

const IMAGE_SIGNS: { mime: string; extension: string; test: (h: Uint8Array) => boolean }[] = [
  { mime: "image/jpeg", extension: "jpg", test: (h) => h[0] === 0xff && h[1] === 0xd8 && h[2] === 0xff },
  {
    mime: "image/png",
    extension: "png",
    test: (h) => h[0] === 0x89 && h[1] === 0x50 && h[2] === 0x4e && h[3] === 0x47 && h[4] === 0x0d && h[5] === 0x0a && h[6] === 0x1a && h[7] === 0x0a,
  },
  { mime: "image/webp", extension: "webp", test: (h) => ascii(h, 0, 4) === "RIFF" && ascii(h, 8, 12) === "WEBP" },
  { mime: "image/gif", extension: "gif", test: (h) => ascii(h, 0, 6).startsWith("GIF8") },
  { mime: "image/avif", extension: "avif", test: (h) => ascii(h, 4, 8) === "ftyp" && ascii(h, 8, 11) === "avi" },
];

/** The real format of the file's first bytes, or null when they are not one of the allowed images. */
async function sniffImage(file: File): Promise<{ mime: string; extension: string } | null> {
  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const found = IMAGE_SIGNS.find((sign) => sign.test(head));
  return found ? { mime: found.mime, extension: found.extension } : null;
}

function ascii(bytes: Uint8Array, from: number, to: number): string {
  return String.fromCharCode(...bytes.slice(from, to));
}

async function POST_handler(req: NextRequest): Promise<Response> {
  const auth = await requireAuth({});
  if (auth.error !== null) return fail(auth.error, auth.status);

  const wait = throttled(auth.user.id);
  if (wait !== null) return fail(`Upload bahut tezi se ho rahe hain — ${wait}s baad try karo.`, 429);

  // Refuse on the declared length before the body is buffered into memory.
  const declared = Number(req.headers.get("content-length") ?? "");
  if (Number.isFinite(declared) && declared > MAX_BYTES + 64 * 1024) {
    return fail("File 3 MB se badi hai — chhoti karke bhejo.", 413);
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail("Request me file nahi mili — form-data me 'file' bhejo.");
  }

  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return fail("Koi file select nahi hui.");
  if (!EXTENSIONS[file.type]) {
    return fail(`Sirf JPG, PNG, WebP, GIF ya AVIF chalta hai ( mili: ${file.type || "unknown"} ).`);
  }
  if (file.size > MAX_BYTES) {
    return fail(`File ${(file.size / 1024 / 1024).toFixed(1)} MB hai — 3 MB se chhoti karo.`);
  }

  // A browser sends whatever the file claims to be, so the bytes decide: an HTML or SVG body
  // renamed to .jpg would otherwise be stored under our own host as `image/jpeg`.
  const sniffed = await sniffImage(file);
  if (!sniffed) return fail("File ke andar ke bytes image nahi bane (photo ka original file hi upload karo).");

  const rawFolder = String(form.get("folder") ?? "misc");
  const folder = ALLOWED_FOLDER.has(rawFolder) ? rawFolder : "misc";
  const filename = `${safeName(file.name, "image")}-${Date.now()}.${sniffed.extension}`;

  try {
    const target = path.join(process.cwd(), "public", "uploads", folder);
    await mkdir(target, { recursive: true });
    await writeFile(path.join(target, filename), Buffer.from(await file.arrayBuffer()));
  } catch {
    return fail("Upload disk par save nahi ho paya — server ki storage/permissions check karo.", 500);
  }

  return Response.json({ url: `/uploads/${folder}/${filename}`, storage: "local-public" });
}
export const POST = (...args: Parameters<typeof POST_handler>) => withApi(args[0], "POST", () => POST_handler(...args));
