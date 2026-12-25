/**
 * One place that decides whether a string an admin typed is safe to put into an `href`,
 * a `src`, or a server-side `fetch`.
 *
 * Admin content fields are trusted for *what* they say, not for *how they are addressed*:
 * a `javascript:` body in a footer link or a `https://169.254.169.254` pricing URL executes
 * on our own origin or reaches the cloud instance behind it. Every render or redirect path
 * re-checks stored data here, because rows seeded before this rule exist, and
 * `blocks`/`faqs` payloads are JSON that never passed through the admin field validators.
 */

/** Schemes a browser link may use. Anything else is dropped, not escaped. */
const LINK_SCHEMES = new Set(["http", "https", "mailto", "tel"]);
/** Schemes a server may resolve and fetch. */
const FETCH_SCHEMES = new Set(["http", "https"]);

/** The scheme of an absolute URL, or "" for a relative one, ignoring whitespace tricks. */
function schemeOf(raw: string): string {
  const probe = raw.toLowerCase().replace(/[\s\u0000-\u001f]/g, "");
  const head = probe.split(/[/?#]/)[0];
  const match = /^([a-z][a-z0-9+.-]*):/.exec(head);
  return match ? match[1] : "";
}

/** A path on this site: `/news/x`, `#section` — never `//host`, which is off-site. */
function isRootRelative(raw: string): boolean {
  if (raw.startsWith("#")) return true;
  if (!raw.startsWith("/")) return false;
  if (raw.startsWith("//")) return false;
  return !raw.startsWith("/\\");
}

/**
 * The href a public page may render. Null means "do not render this link at all" — a
 * dropped link costs one button, a rendered bad one costs the whole page.
 */
export function safeHref(value: unknown): string | null {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  const scheme = schemeOf(raw);
  if (scheme) return LINK_SCHEMES.has(scheme) ? raw : null;
  return isRootRelative(raw) ? raw : null;
}

/** A URL the server may fetch or a browser may be redirected to: absolute http(s), nothing else. */
export function safeExternalUrl(value: unknown): string | null {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  const scheme = schemeOf(raw);
  if (scheme && !FETCH_SCHEMES.has(scheme)) return null;
  try {
    // Stored rows sometimes drop the scheme (`brokerzero.com/pricing`); resolve it as https,
    // exactly as the /go redirect does, so the guard normalises instead of silently unlinking.
    const parsed = new URL(scheme ? raw : `https://${raw}`);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}

/**
 * An admin-owned "own route" field (e.g. a tool's page path). This site only, so a saved
 * `https://evil.example` cannot turn a calculator URL into an off-site redirect.
 */
export function safeInternalPath(value: unknown): string | null {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  return isRootRelative(raw) ? raw : null;
}

const BLOCKED_HOST_SUFFIX = [".localhost", ".local", ".internal", ".home.arpa"];

/**
 * Whether the server may be pointed at this URL by stored data (a broker's pricing page, an
 * env-configured scraper page). The response text of these fetches ends up in Admin as tariff hints,
 * so an address inside the cloud network would turn a content field into a read primitive.
 *
 * Only the address shapes we can see without resolving DNS: literals, the metadata range and the
 * internal names. A public hostname that resolves to a private address is outside what a
 * serverless function can check without a custom resolver, and no scraper here targets one.
 */
export function safeFetchTarget(value: unknown): string | null {
  const absolute = safeExternalUrl(value);
  if (!absolute) return null;
  let host: string;
  try {
    host = new URL(absolute).hostname.toLowerCase();
  } catch {
    return null;
  }
  if (!host || BLOCKED_HOST_SUFFIX.some((suffix) => host.endsWith(suffix))) return null;

  const bracketed = host.match(/^\[(.*)\]$/);
  if (bracketed) return isBlockedIPv6(bracketed[1]) ? null : absolute;

  // Every real scrape target is a dotted hostname, so a single label, a bare integer
  // (http://2130706433) or a hex form is refused before the private-range checks.
  if (!host.includes(".")) return null;
  if (isBlockedIPv4(host)) return null;
  return absolute;
}

/** `10/8`, loopback, `0/8`, carrier-grade NAT `100.64/10`, link-local incl. the cloud metadata address, `192.168/16`, `172.16/12`. */
function isBlockedIPv4(host: string): boolean {
  if (!/^\d+\.\d+\.\d+\.\d+$/.test(host)) return false;
  const [a = 0, b = 0] = host.split(".").map(Number);
  if (a === 10 || a === 127 || a === 0 || a === 100) return true;
  if (a === 169 && b === 254) return true;
  if (a === 192 && b === 168) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  return false;
}

const HEXTET = /^[0-9a-f]{1,4}$/;

/**
 * An IPv6 literal as eight hextets, or null when it is not a readable address.
 *
 * Comparing text is not enough: a URL parser rewrites `::ffff:169.254.169.254` into
 * `::ffff:a9fe:a9fe`, so the private-range rules have to run on the numbers behind the string.
 */
function expandIPv6(raw: string): number[] | null {
  const text = raw.toLowerCase().split("%")[0];
  const halves = text.split("::");
  if (halves.length > 2) return null;
  const hextets = (chunk: string): number[] | null => {
    if (!chunk) return [];
    const out: number[] = [];
    for (const item of chunk.split(":")) {
      if (!HEXTET.test(item)) return null;
      out.push(parseInt(item, 16));
    }
    return out;
  };
  const left = hextets(halves[0] ?? "");
  const right = halves.length === 2 ? hextets(halves[1] ?? "") : [];
  if (!left || !right) return null;
  if (halves.length === 1) return left.length === 8 ? left : null;
  const gap = 8 - left.length - right.length;
  return gap < 0 ? null : [...left, ...new Array<number>(gap).fill(0), ...right];
}

/** The address inside `::ffff:1.2.3.4` and its hex form, which is how the metadata IP arrives here. */
function embeddedIPv4(groups: number[]): string | null {
  const head = groups.slice(0, 5);
  if (!head.every((part) => part === 0) || (groups[5] !== 0xffff && groups[5] !== 0)) return null;
  const hi = groups[6] ?? 0;
  const lo = groups[7] ?? 0;
  return `${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`;
}

function isBlockedIPv6(host: string): boolean {
  const groups = expandIPv6(host);
  if (!groups) return true;
  const head = groups[0] ?? 0;
  if ((head & 0xfe00) === 0xfc00) return true; // fc00::/7 unique-local
  if ((head & 0xffc0) === 0xfe80) return true; // fe80::/10 link-local
  const mapped = embeddedIPv4(groups);
  if (mapped) return isBlockedIPv4(mapped);
  const zero = (part: number) => part === 0;
  return groups.every(zero) || (groups[7] === 1 && groups.slice(0, 7).every(zero));
}
