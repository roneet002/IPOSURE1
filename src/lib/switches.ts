/**
 * Chhote pure helpers jo client aur server dono par chalte hain
 * (koi DB import nahi — client bundle safe).
 */

/**
 * Admin ka section on/off flag: `0`, `false`, `no`, `off`, `hide`, `hidden` = chhupao.
 * Khaali ya kuch bhi aur = dikhaao (default visible — purane rows kabhi nahi chhup-te).
 */
export function isOff(value: string | null | undefined): boolean {
  const v = String(value ?? "")
    .trim()
    .toLowerCase();
  return v === "0" || v === "false" || v === "no" || v === "off" || v === "hide" || v === "hidden";
}

/** Iska ulta — padhne me saaf rahe (`sectionOn(settings, "sec.home.s2.show")`). */
export function isOn(value: string | null | undefined): boolean {
  return !isOff(value);
}

/**
 * `Label | /path` lines -> link objects (admin ke link blocks isi format me hain).
 * Bina path wali line ignore; `#`/`javascript:` jaisa href bhi ignore (safe-url rule).
 */
export function parseLinkLines(
  value: string | null | undefined
): { label: string; href: string }[] {
  const out: { label: string; href: string }[] = [];
  for (const line of String(value ?? "").split(/\r?\n/)) {
    const raw = line.trim();
    if (!raw) continue;
    const idx = raw.indexOf("|");
    const label = (idx >= 0 ? raw.slice(0, idx) : raw).trim();
    const href = (idx >= 0 ? raw.slice(idx + 1) : "").trim();
    if (!label || !href) continue;
    if (/^(javascript|data|vbscript):/i.test(href)) continue;
    if (!/^(\/|https?:\/\/|mailto:|tel:)/i.test(href)) continue;
    out.push({ label, href });
  }
  return out;
}

/** Comma/newline separated slug list -> clean array. */
export function parseSlugList(value: string | null | undefined): string[] {
  return String(value ?? "")
    .split(/[,\n]/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}
