import Link from "next/link";
import { poppins } from "@/lib/fonts";
import { pickLocale } from "@/lib/queries";
import { getCachedSettings } from "@/lib/settings-server";
import "./globals.css";

/**
 * Root 404 (locale layout se bahar, isliye self-contained). Heading aur button
 * label Admin → Settings → "Misc strings" se badal sakte hain:
 * `misc.notFound` (heading) aur `site_name` (button).
 */
export default async function GlobalNotFound() {
  let heading = "Page not found";
  let sub = "The page you are looking for does not exist.";
  let cta = "Go to MoneyNaama →";
  try {
    const s = await getCachedSettings();
    heading = pickLocale(s, "misc.notFound", "") || heading;
    sub = pickLocale(s, "misc.notFoundSub", "") || sub;
    const site = pickLocale(s, "site_name", "");
    if (site) cta = `Go to ${site} →`;
  } catch {
    // DB down — built-in copy.
  }
  return (
    <html lang="en" className={poppins.variable}>
      <body>
        <main style={{ fontFamily: "var(--font-poppins), system-ui, sans-serif", padding: "4rem 1.5rem", textAlign: "center" }}>
          <p style={{ color: "#D32F2F", fontWeight: 800, letterSpacing: "0.1em", fontSize: "12px" }}>
            404
          </p>
          <h1 style={{ fontSize: "clamp(1.8rem, 4vw, 2.6rem)", fontWeight: 900, lineHeight: 1.18, margin: "0.5rem 0" }}>
            {heading}
          </h1>
          <p style={{ color: "#555", marginBottom: "1.5rem" }}>{sub}</p>
          <Link
            href="/en"
            style={{
              display: "inline-block",
              background: "#D32F2F",
              color: "#fff",
              fontWeight: 700,
              padding: "0.6rem 1.4rem",
              borderRadius: "0.5rem",
              textDecoration: "none",
            }}
          >
            {cta}
          </Link>
        </main>
      </body>
    </html>
  );
}
